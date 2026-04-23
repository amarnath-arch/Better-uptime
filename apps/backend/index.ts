import app from "./app";

app.listen(3000, () => {
  console.log("listening on port : ", process.env.PORT ?? 4000);
});
