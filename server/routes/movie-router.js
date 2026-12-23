const express = require("express");
const createMovieController = require("../controllers/movie-ctrl");
const Movie = require("../models/movie-model");

module.exports = function createMovieRouter(model = Movie) {
  const router = express.Router();
  const ctrl = createMovieController(model);
  router.param("id", (req, res, next, id) => {
    if (!/^[0-9a-f]{24}$/i.test(id)) return res.status(400).json({ success: false, error: "Invalid movie ID" });
    next();
  });
  router.post("/movie", ctrl.createMovie);
  router.put("/movie/:id", ctrl.updateMovie);
  router.delete("/movie/:id", ctrl.deleteMovie);
  router.get("/movie/:id", ctrl.getMovieById);
  router.get("/movies", ctrl.getMovies);
  return router;
};
