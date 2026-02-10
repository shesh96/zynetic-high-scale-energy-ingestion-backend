import "reflect-metadata";
import express from "express";
import { AppDataSource } from "./config/database";

const app = express();
const PORT = process.env.PORT || 3000;

import routes from "./routes";

app.use(express.json());
app.use("/v1", routes);

AppDataSource.initialize()
    .then(() => {
        console.log("Data Source has been initialized!");
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Error during Data Source initialization", err);
    });
