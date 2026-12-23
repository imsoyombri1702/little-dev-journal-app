import express from "express";

const app = express();
const port = 3000;

app.get("/", (req, res) => {
  res.redirect("/profiles");
});

app.get("/profiles", (req, res) => {
  res.status(200).json({
    data: {
      name: "john",
      age: 20,
    },
  });
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
