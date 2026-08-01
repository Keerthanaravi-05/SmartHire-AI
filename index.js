const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const multer = require("multer");
const db = require("./db");

const app = express();
const session = require("express-session");

// View Engine
app.set("view engine", "ejs");

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(__dirname));
app.use(session({
    secret: "smarthire_secret_key",
    resave: false,
    saveUninitialized: false
}));

// Multer Storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });

// ---------------- HOME ----------------

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "home.html"));
});

// ---------------- PAGES ----------------

app.get("/login.html", (req, res) => {
    res.sendFile(path.join(__dirname, "login.html"));
});

app.get("/register.html", (req, res) => {
    res.sendFile(path.join(__dirname, "register.html"));
});

app.get("/dashboard.html", (req, res) => {
    res.sendFile(path.join(__dirname, "dashboard.html"));
});

app.get("/analysis.html", (req, res) => {
    res.sendFile(path.join(__dirname, "analysis.html"));
});

app.get("/admin-login.html", (req, res) => {
    res.sendFile(path.join(__dirname, "admin-login.html"));
});

app.get("/admin-dashboard.html", (req, res) => {
    res.sendFile(path.join(__dirname, "admin-dashboard.html"));
});

app.get("/company-login.html", (req, res) => {
    res.sendFile(path.join(__dirname, "company-login.html"));
});

app.get("/company-dashboard.html", (req, res) => {
    res.sendFile(path.join(__dirname, "company-dashboard.html"));
});
app.get("/post-job.html", (req, res) => {
    res.sendFile(path.join(__dirname, "post-job.html"));
});
app.get("/jobs.html", (req, res) => {
    res.sendFile(path.join(__dirname, "jobs.html"));
});
// ---------------- REGISTER ----------------

app.post("/register", (req, res) => {

    const { fullname, email, username, password } = req.body;

    const sql =
        "INSERT INTO users(fullname,email,username,password) VALUES (?,?,?,?)";

    db.query(sql,
        [fullname, email, username, password],
        (err) => {

            if (err) {
                console.log(err);
                return res.send("Registration Failed");
            }

            res.redirect("/login.html");

        });

});

// ---------------- CANDIDATE LOGIN ----------------

app.post("/login", (req, res) => {

    const { username, password } = req.body;

    const sql =
        "SELECT * FROM users WHERE username=? AND password=?";

    db.query(sql,
        [username, password],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.send("Login Failed");
            }

            if (result.length > 0) {

    req.session.user = result[0];

    res.redirect("/dashboard.html");

}else {

                res.send("Invalid Candidate Login");

            }

        });

});
app.post("/admin-login", (req, res) => {

    const { username, password } = req.body;

    const sql =
        "SELECT * FROM admins WHERE username=? AND password=?";

    db.query(sql,
        [username, password],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.send("Admin Login Failed");
            }
            console.log(result);
            if (result.length > 0) {
console.log("Admin Dashboard Route Working");
                res.redirect("/admin-dashboard");

            } else {

                res.send("Invalid Admin Username or Password");

            }

        });

});

// ---------------- COMPANY LOGIN ----------------

app.post("/company-login", (req, res) => {

    const { email, password } = req.body;

    const sql =
        "SELECT * FROM companies WHERE email=? AND password=?";

    db.query(sql,
        [email, password],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.send("Company Login Failed");
            }

            if (result.length > 0) {

                res.redirect("/company-dashboard.html");

            } else {

                res.send("Invalid Company Login");

            }

        });

});

// ---------------- RESUME UPLOAD ----------------

app.post("/upload", upload.single("resume"), (req, res) => {

    if (!req.file) {
        return res.send("Please Upload Resume");
    }

    res.redirect("/analysis.html");

});

// ---------------- ADMIN PANEL ----------------

app.get("/admin", (req, res) => {

    const search = req.query.search;

    let sql = "SELECT * FROM users";
    let values = [];

    if (search && search.trim() !== "") {

        sql = "SELECT * FROM users WHERE username LIKE ?";
        values = ["%" + search + "%"];

    }

    db.query(sql, values, (err, result) => {

        if (err) {
            console.log(err);
            return res.send("Database Error");
        }

        res.render("admin", {
            users: result
        });

    });

});
// ---------------- EDIT USER ----------------

app.get("/edit/:id", (req, res) => {

    const id = req.params.id;

    db.query(
        "SELECT * FROM users WHERE id=?",
        [id],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.send("Error Loading User");
            }

            if (result.length === 0) {
                return res.send("User Not Found");
            }

            res.render("edit", {
                user: result[0]
            });

        }
    );

});

// ---------------- UPDATE USER ----------------

app.post("/update/:id", (req, res) => {

    const id = req.params.id;

    const { fullname, email, username, password } = req.body;

    const sql =
        "UPDATE users SET fullname=?, email=?, username=?, password=? WHERE id=?";

    db.query(
        sql,
        [fullname, email, username, password, id],
        (err) => {

            if (err) {
                console.log(err);
                return res.send("Update Failed");
            }

            res.redirect("/admin");

        }
    );

});

// ---------------- DELETE USER ----------------

app.get("/delete/:id", (req, res) => {

    const id = req.params.id;

    db.query(
        "DELETE FROM users WHERE id=?",
        [id],
        (err) => {

            if (err) {
                console.log(err);
                return res.send("Delete Failed");
            }

            res.redirect("/admin");

        }
    );

});
// ---------------- ADMIN DASHBOARD ----------------

app.get("/admin-dashboard", (req, res) => {

    db.query("SELECT COUNT(*) AS totalCandidates FROM users", (err, users) => {

        if (err) return res.send(err);

        db.query("SELECT COUNT(*) AS totalResumes FROM users", (err2, resumes) => {

            if (err2) return res.send(err2);

            res.render("admin-dashboard", {
                totalCandidates: users[0].totalCandidates,
                totalResumes: resumes[0].totalResumes,
                shortlisted: 0,
                pending: users[0].totalCandidates
            });

        });

    });

});
// ---------------- POST JOB ----------------

app.post("/post-job", (req, res) => {

    const {
        company_name,
        job_title,
        skills,
        experience,
        salary,
        description
    } = req.body;


    const sql =
    "INSERT INTO jobs(company_name,job_title,skills,experience,salary,description) VALUES (?,?,?,?,?,?)";


    db.query(
        sql,
        [
            company_name,
            job_title,
            skills,
            experience,
            salary,
            description
        ],
        (err) => {

            if(err){
                console.log(err);
                return res.send("Job Posting Failed");
            }

            res.send("Job Posted Successfully");

        }
    );

});
// ---------------- VIEW JOBS ----------------

app.get("/jobs", (req, res) => {

    const sql = "SELECT * FROM jobs";

    db.query(sql, (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                error: "Database Error"
            });
        }

        res.json(result);

    });

});
// ---------------- CANDIDATE PROFILE ----------------


// Open Profile Page
app.get("/profile", (req, res) => {

    if (!req.session.user) {

        return res.redirect("/login.html");

    }


    res.render("profile", {

        user: req.session.user

    });


});



// Update Profile
app.post("/update-profile", (req, res) => {


    if (!req.session.user) {

        return res.redirect("/login.html");

    }


    const id = req.session.user.id;


    const {
        fullname,
        email,
        username,
        password
    } = req.body;



    const sql =
    "UPDATE users SET fullname=?, email=?, username=?, password=? WHERE id=?";



    db.query(
        sql,
        [
            fullname,
            email,
            username,
            password,
            id
        ],
        (err) => {


            if(err){

                console.log(err);

                return res.send("Profile Update Failed");

            }



            // Update session data also

            req.session.user.fullname = fullname;
            req.session.user.email = email;
            req.session.user.username = username;
            req.session.user.password = password;



            res.send("Profile Updated Successfully");


        }
    );


});
// SERVER

app.listen(3000, () => {
    console.log("🚀 SmartHire AI Server Running");
    console.log("http://localhost:3000");
});