var express = require("express");
var bodyParser = require("body-parser");
var mongodb = require("mongodb");
var ObjectId = mongodb.ObjectId;

var CONTACTS_COLLECTION = "contacts";
var app = express();
var db;

app.use(bodyParser.json());
app.use(express.static(__dirname + "/dist/contact-app/browser"));

app.get("/health", function(req, res) {
    res.status(200).json({ status: "ok" });
});

function handleError(res, reason, message, code) {
    console.log("Ошибка: " + reason);
    res.status(code || 500).json({ error: message });
}

mongodb.MongoClient.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/contactsdb")
    .then(function(client) {
        db = client.db();
        console.log("База данных подключена");

        app.listen(process.env.PORT || 8080, "0.0.0.0", function() {
            console.log("Приложение запущено на порту " + (process.env.PORT || 8080));
        });
    })
    .catch(function(err) {
        console.log(err);
        process.exit(1);
    });

app.get("/v1/contact", async function(req, res) {
    try {
        var contacts = await db.collection(CONTACTS_COLLECTION)
            .find({}).toArray();

        res.status(200).json(contacts);
    } catch (err) {
        handleError(res, err, "Ошибка получения контактов");
    }
});

app.post("/v1/contact", async function(req, res) {
    try {
        var contact = req.body;
        delete contact._id;

        if (!contact.name || !contact.name.trim()) {
            return handleError(res, "Name", "Не указано имя", 400);
        }

        contact.createDate = new Date();

        var result = await db.collection(CONTACTS_COLLECTION)
            .insertOne(contact);

        contact._id = result.insertedId;
        res.status(201).json(contact);
    } catch (err) {
        handleError(res, err, "Ошибка создания контакта");
    }
});

app.get("/v1/contact/:id", async function(req, res) {
    try {
        var contact = await db.collection(CONTACTS_COLLECTION)
            .findOne({ _id: new ObjectId(req.params.id) });

        if (!contact) {
            return handleError(res, "Not found", "Контакт не найден", 404);
        }

        res.status(200).json(contact);
    } catch (err) {
        handleError(res, err, "Ошибка получения контакта", 400);
    }
});

app.put("/v1/contact/:id", async function(req, res) {
    try {
        var contact = req.body;
        delete contact._id;

        var id = new ObjectId(req.params.id);

        var result = await db.collection(CONTACTS_COLLECTION)
            .updateOne({ _id: id }, { $set: contact });

        if (!result.matchedCount) {
            return handleError(res, "Not found", "Контакт не найден", 404);
        }

        var updatedContact = await db.collection(CONTACTS_COLLECTION)
            .findOne({ _id: id });

        res.status(200).json(updatedContact);
    } catch (err) {
        handleError(res, err, "Ошибка обновления контакта", 400);
    }
});

app.delete("/v1/contact/:id", async function(req, res) {
    try {
        var result = await db.collection(CONTACTS_COLLECTION)
            .deleteOne({ _id: new ObjectId(req.params.id) });

        if (!result.deletedCount) {
            return handleError(res, "Not found", "Контакт не найден", 404);
        }

        res.status(200).json(req.params.id);
    } catch (err) {
        handleError(res, err, "Ошибка удаления контакта", 400);
    }
});

app.delete("/v1/contact", async function(req, res) {
    try {
        var result = await db.collection(CONTACTS_COLLECTION)
            .deleteMany({});

        res.status(200).json({ deleted: result.deletedCount });
    } catch (err) {
        handleError(res, err, "Ошибка удаления контактов");
    }
});

app.get("*", function(req, res) {
    res.sendFile(__dirname + "/dist/contact-app/browser/index.html");
});
