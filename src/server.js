const { app } = require('./app');

// Azure App Service tells the app which port to use through PORT.
const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`App listening on port ${port}`);
});
