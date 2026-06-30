require('dotenv').config();

const express = require("express")
const { Client } = require("pg")

const app = express()
const connectionString = process.env.POSTGRESS_URI

async function AddItems() {
    const client = new Client({ connectionString })
    await client.connect()
    try {
        // Pushing to the database and return the inserted row
        const insertUsers = 'INSERT INTO users (email, password_hash, first_name, last_name, shipping_address) VALUES($1,$2,$3,$4,$5) RETURNING *';
        const insertUserValues = ['john.doe@example.com', '$2b$12$eImiTXuWVxfM37uY4JANjQ==', 'John', 'Doe', '123 Main St New York NY']
        const databaseInstall = await client.query(insertUsers, insertUserValues)

        console.log('Inserted At', databaseInstall.rows[0].email)
        return databaseInstall.rows[0]
    } finally {
        await client.end()
    }
}
//middleware


app.use(express.json())

app.get("/", (req, res) => {
    res.send("server is running")
})

app.get("/addUser", async (req, res) => {
    try {
        const inserted = await AddItems()
        res.status(201).json({ inserted })
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: err.message })
    }
})

app.get("/getAllItems", async (req, res) => {
    const client = new Client({ connectionString })
    await client.connect()
    try {
        const result = await client.query('SELECT * FROM users')
        res.json({ rows: result.rows })
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: err.message })
    } finally {
        await client.end()
    }
})


app.listen(3000, () => {
    console.log("running on port 3000")
})

