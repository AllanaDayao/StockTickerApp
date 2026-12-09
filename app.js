var express = require('express');
var app = express();
const { MongoClient } = require('mongodb');
const connString = "mongodb+srv://allanadenisedayao_db_user:stockTicking00@part1.z2vpf6b.mongodb.net/";
const client = new MongoClient(connString);
let collection;

// connect to mongo
async function connectDB() {
    await client.connect();
    const db = client.db("Stock");
    collection = db.collection("PublicCompanies");
    console.log("Connected to db");
}

// show form in html
app.get('/', function (req,res) {
    res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Stock Ticker Form</title>
        <style>
            body {
                margin: 0;
                padding: 40px 16px;
                background-color: #f7f7f7;
            }

            main {
                max-width: 480px;
                margin: 0 auto;
                padding: 28px;
                background-color: #ffffff;
                border: 1px solid #dddddd;
                text-align: center;
            }

            label[for="input"] {
                display: block;
                margin-bottom: 8px;
            }

            input[type="text"] {
                width: 100%;
                padding: 10px 12px;
                margin-bottom: 16px;
                border: 1px solid #bbbbbb;
                box-sizing: border-box;
                font-size: 16px;
            }

            .radio-group {
                margin-bottom: 20px;
            }

            .radio-group label {
                margin-right: 14px;
                cursor: pointer;
            }

            button[type="submit"] {
                background-color: #2563eb;
                color: #ffffff;
                border: none;
                border-radius: 6px;
                padding: 10px 24px;
                font-size: 16px;
                cursor: pointer;
            }
        </style>
    </head>

    <body>
        <main>
            <form action = "/process" method = "GET">
                <label for = "input">Company Name or Stock Ticker: </label>
                <input type = "text" id = "input" name ="inputText">

                <!---- Radio buttons ---->
                <div class = "radio-group">
                    <input type = "radio" id = "typeCompany" name = "inputType" value = "company">
                    <label for = "typeCompany" >Company</label>
                    <input type = "radio" id = "typeTicker" name = "inputType" value = "ticker">
                    <label for = "typeTicker" >Stock Ticker</label>
                </div>

                <button type = "submit">Search</button>
            </form>
        </main>
    </body>
    </html>
    `);
});

// process the form
app.get('/process', async function (req,res) {

    try{
        const searchName = (req.query.inputText || "").trim();
        const searchType = (req.query.inputType);

        // find corresponding search data in the db
        let query = {};
        if (searchType == "ticker") {
            query = { ticker: searchName };
        }
        else {
            query = { company: searchName };
        }

        // display in console
        const results = await collection.find(query).toArray();
        for (let i = 0; i < results.length; i++) {

            console.log(
                results[i].company + " | " + results[i].ticker + " | " + results[i].price
            );
        }

        // then display on webpage
        let output = "<!DOCTYPE html><html><head><title>Results</title></head>";
        output += "<body style = 'margin: 0; padding: 40px 16px; background-color: #f7f7f7;'>";
        output += "<main style = 'max-width: 480px; margin: 0 auto; padding: 28px; background-color: #ffffff; border: 1px solid #dddddd; text-align: center;'>";
        output += "<h1 style = 'margin-top: 0; margin-bottom: 20px; font-size: 25px;'>Search Results</h1>";

        if (results.length === 0) {
            output += "<p style='margin-bottom: 20px;'>No matching companies found</p>";
        }
        else {
            output += "<ul style = 'list-style: none; padding: 10px; margin: 0 0 20px 0;'>";
            for (let i = 0; i < results.length; i++) {
                output +=
                    "<li style = 'display: inline-block; margin-right: 15px;font-size: 16px;' >" + 
                    results[i].company +
                    " | Ticker: " + 
                    results[i].ticker + 
                    " | Price: $" + 
                    results[i].price +
                    "</li>"
            }
            output += "</ul>";
        }

        output += "<br><a href = '/' style = 'background-color: #2563eb; color: #ffffff; text-decoration: none; border: none; border-radius: 6px; padding: 10px 24px; font-size: 16px;'>Search Again</a>";
        output += "</body></html>";
        res.send(output);

    } catch (err) {
        console.log("Error: " + err);
        res.send("Error processing request");
    } 
});

// connect to db and start server
connectDB().then(function () {
    var port = process.env.PORT || 8080;
    app.listen(port, function() {
        console.log("Running on port " + port);
    });
}).catch(function (err) {
    console.log("Connection error: " + err);
});



