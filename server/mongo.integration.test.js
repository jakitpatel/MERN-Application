const { test } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const { createApp } = require("./index");
test("real MongoDB create/read/update/delete", { skip: !process.env.MONGODB_TEST_URI }, async () => {
  const dbName = "movie_test_" + randomUUID().replaceAll("-", "");
  let server;
  try {
    await mongoose.connect(process.env.MONGODB_TEST_URI,{dbName,serverSelectionTimeoutMS:5000});
    server = createApp().listen(0,"127.0.0.1");
    await new Promise(resolve => server.once("listening",resolve));
    const base = "http://127.0.0.1:" + server.address().port + "/api";
    const data = {name:"integration",time:["18:00"],rating:8};
    const call = (path,method="GET",body) => fetch(base+path,{method,headers:{"content-type":"application/json"},body:body===undefined?undefined:JSON.stringify(body)});
    const response = await call("/movie","POST",data);
    assert.equal(response.status,201);
    const {id}=await response.json();
    assert.equal((await (await call("/movie/"+id)).json()).data.name,"integration");
    assert.equal((await call("/movie/"+id,"PUT",{...data,rating:9})).status,200);
    assert.equal((await (await call("/movie/"+id)).json()).data.rating,9);
    assert.equal((await call("/movie/"+id,"DELETE")).status,200);
    assert.deepEqual((await (await call("/movies")).json()).data,[]);
  } finally {
    if(server) await new Promise(resolve => server.close(resolve));
    if(mongoose.connection.readyState===1) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});
