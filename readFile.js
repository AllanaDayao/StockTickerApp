var readline = require('readline');
var fs = require('fs');
const { MongoClient } = require('mongodb');

async function run_P1() {
    // connecting to mongo
    const connString = "mongodb+srv://allanadenisedayao_db_user:stockTicking00@part1.z2vpf6b.mongodb.net/";
    const client = new MongoClient(connString);

    try {
        await client.connect();
        const db = client.db("Stock");
        const collection = db.collection("PublicCompanies");

        // readline mod
        var myFile = readline.createInterface({
            input: fs.createReadStream('companies-1.csv')
        });

        var isFirstLine = true;
        for await (const line of myFile) {

            // skip first line
            if (isFirstLine) {
                isFirstLine = false;
                continue;
            }
            
            // display each line 
            console.log(line);

            // store info in each line
            const parts = line.split(",");
            const company = parts[0];
            const ticker = parts[1];
            const price = parts[2];

            // create doc
            const doc = {
                company: company,
                ticker: ticker,
                price: price
            };

            // insert doc
            await collection.insertOne(doc);
        };
    } finally {
        await client.close();
    }
}

run_P1();

