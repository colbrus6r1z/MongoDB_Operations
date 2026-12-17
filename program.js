const connect = require("./db");
const { ObjectId } = require("mongodb");

const runDatabaseQueries = async () => {
  const db = await connect();
  if (!db) {
    throw new Error("Could not connect to MongoDB.");
  }

  try {
    const movies = db.collection("movies");
//Insert a new user into the users collection
    const insertedUser = await db.collection("users").insertOne({
      name: "Jane Doe",
      email: "jane.doe@example.com",
    });
    console.log("Inserted User:", insertedUser);
//Find all movies directed by Christopher Nolan
    const nolanMovies = await movies
      .find({ directors: "Christopher Nolan" })
      .toArray();
    console.log("Christopher Nolan Movies:", nolanMovies);
//Find Action movies sorted by year in descending order
    const actionMovies = await movies
      .find({ genres: "Action" })
      .sort({ year: -1 })
      .toArray();
    console.log("Action Movies by Year:", actionMovies);
//Find movies with an IMDb rating greater than 8 and project only the title and IMDb rating
    const highlyRatedMovies = await movies
      .find(
        { "imdb.rating": { $gt: 8 } },
        { projection: { title: 1, imdb: 1, _id: 0 } },
      )
      .toArray();
    console.log("Movies Rated Above 8:", highlyRatedMovies);
//Find movies that have both Tom Hanks and Tim Allen in the cast
    const moviesWithBothActors = await movies
      .find({ cast: { $all: ["Tom Hanks", "Tim Allen"] } })
      .toArray();
    console.log("Movies with Tom Hanks and Tim Allen:", moviesWithBothActors);
//Find movies that starred both and only Tom Hanks and Tim Allen.
    const moviesWithOnlyBothActors = await movies
      .find({
        cast: { $all: ["Tom Hanks", "Tim Allen"], $size: 2 },
      })
      .toArray();
    console.log(
      "Movies with Only Tom Hanks and Tim Allen:",
      moviesWithOnlyBothActors,
    );
//Find Comedies directed by Steven Spielberg
    const spielbergComedies = await movies
      .find({ genres: "Comedy", directors: "Steven Spielberg" })
      .toArray();
    console.log("Steven Spielberg Comedies:", spielbergComedies);
//Add that The Matrix is available on Sflix
    const matrixAvailableUpdate = await movies.updateOne(
      { title: "The Matrix" },
      { $set: { available_on: "Sflix" } },
    );
    console.log("The Matrix Availability Update:", matrixAvailableUpdate);
//Increment The Matrix's Metacritic score by 1
    const matrixMetacriticUpdate = await movies.updateOne(
      { title: "The Matrix" },
      { $inc: { metacritic: 1 } },
    );
    console.log("The Matrix Metacritic Update:", matrixMetacriticUpdate);
//Add a new genre "Gen Z" to all movies released in 1997
    const genreUpdate = await movies.updateMany(
      { year: 1997 },
      { $addToSet: { genres: "Gen Z" } },
    );
    console.log("1997 Movie Genre Update:", genreUpdate);
//Increment the IMDb rating of all movies with a rating less than 5 by 1
    const ratingUpdate = await movies.updateMany(
      { "imdb.rating": { $lt: 5 } },
      { $inc: { "imdb.rating": 1 } },
    );
    console.log("Low IMDb Rating Update:", ratingUpdate);
//Delete a comment with a specific ObjectId
    const commentId = process.env.COMMENT_ID;
    if (commentId) {
      if (!ObjectId.isValid(commentId)) {
        throw new Error("COMMENT_ID must be a valid 24-character ObjectId.");
      }
//Delete all comments made for "The Matrix"
      const deletedComment = await db
        .movies.findOne({ title: "The Matrix" }, { _id:1 })
        db.comments.deleteMany({ movie_id: matrix._id }) };
      console.log("Deleted Comment:", deletedComment);
//Delete all movies that do not have any genres listed
    const deletedMoviesWithoutGenres = await movies.deleteMany({
      $or: [{ genres: { $exists: false } }, { genres: { $size: 0 } }],
    });
    console.log("Deleted Movies Without Genres:", deletedMoviesWithoutGenres);
//Aggregate the number of movies released each year
    const moviesPerYear = await movies
      .aggregate([
        { $group: { _id: "$year", count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ])
      .toArray();
    console.log("Movies Per Year:", moviesPerYear);
//Aggregate the average IMDb rating for each director
    const averageRatingByDirector = await movies
      .aggregate([
        { $unwind: "$directors" },
        { $match: { "imdb.rating": { $type: "number" } } },
        {
          $group: {
            _id: "$directors",
            avgRating: { $avg: "$imdb.rating" },
          },
        },
        { $sort: { avgRating: -1 } },
      ])
      .toArray();
    console.log("Average IMDb Rating by Director:", averageRatingByDirector);
  } finally {
    await db.client.close();
  }
};

runDatabaseQueries().catch((error) => {
  console.error("MongoDB queries failed:", error);
  process.exitCode = 1;
});
