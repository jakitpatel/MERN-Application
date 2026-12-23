"use strict";

function validateMovie(req) {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      Object.keys(body).some(key => !["name", "time", "rating"].includes(key))) return null;
  const form = req.is("application/x-www-form-urlencoded");
  const name = body.name;
  const time = form && typeof body.time === "string" ? [body.time] : body.time;
  const rating = form && typeof body.rating === "string" && body.rating.trim() !== ""
    ? Number(body.rating) : body.rating;
  if (typeof name !== "string" || !name.trim() || name.length > 200 ||
      !Array.isArray(time) || time.length < 1 || time.length > 30 ||
      !time.every(v => typeof v === "string" && v.trim() && v.length <= 100) ||
      typeof rating !== "number" || !Number.isFinite(rating)) return null;
  return { name: name.trim(), time: time.map(v => v.trim()), rating };
}
const notFound = res => res.status(404).json({ success: false, error: "Movie not found" });
const invalid = res => res.status(400).json({ success: false, error: "Invalid movie data" });

module.exports = function createMovieController(Movie) {
  return {
    async createMovie(req, res) {
      const data = validateMovie(req);
      if (!data) return invalid(res);
      const movie = await Movie.create(data);
      res.status(201).json({ success: true, id: movie._id, message: "Movie created!" });
    },
    async updateMovie(req, res) {
      const data = validateMovie(req);
      if (!data) return invalid(res);
      const movie = await Movie.findById(req.params.id);
      if (!movie) return notFound(res);
      Object.assign(movie, data);
      await movie.save();
      res.status(200).json({ success: true, id: movie._id, message: "Movie updated!" });
    },
    async deleteMovie(req, res) {
      const movie = await Movie.findByIdAndDelete(req.params.id);
      if (!movie) return notFound(res);
      res.status(200).json({ success: true, data: movie });
    },
    async getMovieById(req, res) {
      const movie = await Movie.findById(req.params.id);
      if (!movie) return notFound(res);
      res.status(200).json({ success: true, data: movie });
    },
    async getMovies(req, res) {
      const movies = await Movie.find({});
      res.status(200).json({ success: true, data: movies });
    }
  };
};
