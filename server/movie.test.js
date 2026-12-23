const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("./index");
const Movie = require("./models/movie-model");
const id = "0123456789abcdef01234567";
const missing = "a".repeat(24);
const valid = { name: "Demo", time: ["18:00"], rating: 8 };
const rows = new Map();
let fail = false;
const model = {
  async create(data) {
    const doc = { ...data, _id: id };
    Object.defineProperty(doc, "save", { value: async () => doc });
    rows.set(id, doc);
    return doc;
  },
  async find() { if (fail) throw Error("private data"); return [...rows.values()]; },
  async findById(key) { return rows.get(key); },
  async findByIdAndDelete(key) { const doc = rows.get(key); rows.delete(key); return doc; }
};
let server, base;
before(async () => {
  server = createApp({ model }).listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  base = "http://127.0.0.1:" + server.address().port;
});
after(async () => { await new Promise(resolve => server.close(resolve)); });
const call = (path, method = "GET", data, headers = {}) => fetch(base + path, {
  method, headers: { "content-type": "application/json", ...headers },
  body: data === undefined ? undefined : typeof data === "string" ? data : JSON.stringify(data)
});
test("CRUD preserves API routes and response contract", async () => {
  assert.deepEqual(await (await call("/api/movies")).json(), {success:true,data:[]});
  const create = await call("/api/movie","POST",valid);
  assert.equal(create.status,201);
  assert.equal((await create.json()).id,id);
  assert.equal((await (await call("/api/movies")).json()).data[0].name,"Demo");
  assert.equal((await (await call("/api/movie/"+id)).json()).data.rating,8);
  assert.equal((await call("/api/movie/"+id,"PUT",{...valid,rating:9})).status,200);
  assert.equal((await (await call("/api/movie/"+id)).json()).data.rating,9);
  assert.equal((await call("/api/movie/"+id,"DELETE")).status,200);
  assert.equal((await call("/api/movie/"+id)).status,404);
});
test("invalid IDs and missing records", async () => {
  for (const method of ["GET","PUT","DELETE"]) {
    const body = method === "PUT" ? valid : undefined;
    assert.equal((await call("/api/movie/invalid",method,body)).status,400);
    assert.equal((await call("/api/movie/"+missing,method,body)).status,404);
  }
});
test("reject injection, unknown keys, oversized fields and invalid types", async () => {
  for (const data of [{...valid,_id:id},{...valid,name:{$ne:null}},{...valid,time:[]},{...valid,time:[""]},{...valid,rating:"8"},{...valid,name:" "},{...valid,name:"a".repeat(201)},JSON.stringify(valid).replace(/}$/, ',"__proto__":{"polluted":true}}')]) {
    assert.equal((await call("/api/movie","POST",data)).status,400);
  }
});
test("reject malformed, oversized and compressed requests", async () => {
  assert.equal((await call("/api/movie","POST","{")).status,400);
  assert.equal((await call("/api/movie","POST",{...valid,name:"a".repeat(17000)})).status,413);
  assert.equal((await call("/api/movie","POST",valid,{"content-encoding":"gzip"})).status,415);
});
test("legacy form encoding accepts repeated times and numeric rating", async () => {
  const response = await call("/api/movie","POST","name=Form&time=18%3A00&time=21%3A00&rating=7",{"content-type":"application/x-www-form-urlencoded"});
  assert.equal(response.status,201);
  assert.deepEqual(rows.get(id).time,["18:00","21:00"]);
  assert.equal(rows.get(id).rating,7);
  rows.clear();
});
test("CORS and host controls, security headers", async () => {
  const blocked = await call("/api/movie","POST",valid,{origin:"https://untrusted.example"});
  assert.equal(blocked.status,403);
  assert.equal(blocked.headers.get("access-control-allow-origin"),null);
  const allowed = await call("/api/movies","GET",undefined,{origin:"http://localhost:3000"});
  assert.equal(allowed.headers.get("access-control-allow-origin"),"http://localhost:3000");
  assert.equal(allowed.headers.get("x-powered-by"),null);
  assert.equal(allowed.headers.get("x-content-type-options"),"nosniff");
  const http = require("node:http");
  const response = await new Promise((resolve,reject) => http.get(base,{headers:{Host:"untrusted.example"}},resolve).on("error",reject));
  response.resume();
  assert.equal(response.statusCode,403);
});
test("database errors are sanitized", async () => {
  fail = true;
  try {
    const response = await call("/api/movies");
    assert.equal(response.status,500);
    assert.deepEqual(await response.json(),{success:false,error:"Internal server error"});
  } finally { fail=false; }
});
test("schema accepts valid and rejects invalid documents and retains collection", async () => {
  assert.equal(Movie.collection.name,"users");
  await new Movie(valid).validate();
  await assert.rejects(new Movie({...valid,time:[]}).validate());
});
