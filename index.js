const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const path = require("path");
const cookieParser = require("cookie-parser")
const app = express();
const userModel = require("./models/userModel")
const contactModel = require("./models/contact")
const flash = require("connect-flash");
const session = require("express-session");
const ejs = require("ejs")
const PORT = process.env.PORT || 3000;

console.log(process.env.PORT)

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");
app.use(cookieParser());
app.use(session({
    secret: "Shhhh",
    saveUninitialized: false,
    resave: false
}));
app.use(flash());


app.use((req, res, next) => {
    res.locals.success_msg = req.flash("success_msg");
    res.locals.error_msg = req.flash("error_msg");
    next()
})

app.get("/", Exist, (req, res) => {
    res.render("signup")
})



app.get("/contact", (req, res) => {
    res.render("contact")
})

app.post("/create", async (req, res) => {

    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
        req.flash("error_msg", "All fields are required");
        return res.redirect("/");
    }

    try {
        // Hash password properly
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        // Create new user in DB
        const user = await userModel.create({
            firstName,
            lastName,
            email,
            password: hash,
        });

        // Generate JWT token
        const token = jwt.sign({ email }, "shhhh");


        // Set cookie
        res.cookie("token", token);

        // Flash message
        req.flash("success_msg", "Account created successfully!");

        console.log("User created successfully");

        // Redirect to login page
        return res.redirect("/login");
    } catch (error) {
        console.log(error, "user not create ")
        req.flash("error_msg", "Something went wrong");
        return res.redirect("/")
    }
})


app.get("/update/:id", async (req, res) => {
    const id = req.params.id;
    const user = await contactModel.findById(id);
    res.render("update", { id: user._id })
})

app.get("/login", (req, res) => {
    res.render("login")
})


app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        req.flash("error_msg", "email or password required");
        return res.redirect("/login");
    }

    try {
        let user = await userModel.findOne({ email });
        if (!user) {
            req.flash("error_msg", "Something went wrong");
            return res.redirect("/login");
        }
        let isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            req.flash("error_msg", "Email or Password Incorrect ");
            return res.redirect("/login");
        }

        let token = jwt.sign({ email }, "shhhh");
        res.cookie("token", token);
        req.flash("success_msg", "Account created Successfully");
        res.redirect("/home")
    } catch (error) {
        console.log("user not found");
        req.flash("error_msg", "Something went wrong ");
        return res.redirect("/login");
    }
})


app.post("/createContact", isLogin, async (req, res) => {
    const { firstName, lastName, contactNumber } = req.body;

    if (!firstName || !lastName || !contactNumber) {
        req.flash("error_msg", "email or password required");
        return res.redirect("/contact");
    }

    try {
        let number = await contactModel.create({
            firstName,
            lastName,
            contactNumber,
            user: req.user.id
        });
        // Step 2️⃣ — Push contact ID to user’s allContacts array
        await userModel.findByIdAndUpdate(
            req.user._id,
            { $push: { allContacts: number._id } }
        );
        if (number) {
            req.flash("success_msg", "Number added Successfully");
            return res.redirect("/home");
        }
    } catch (error) {
        req.flash("error_msg", "Number Not added");
        return res.redirect("/contact");
    }
})


app.post("/update/:id", async (req, res) => {
    const id = req.params.id;
    const { firstName, lastName, contactNumber } = req.body;
    const number = await contactModel.findByIdAndUpdate(id, { firstName, lastName, contactNumber });
    req.flash("success_msg", "update Sucessfully")
    return res.redirect("/home")
})

app.get("/logout", (req, res) => {
    let token = res.cookie("token", "");
    res.redirect("/");
})

app.get("/home", isLogin, async (req, res) => {
    try {
        let contacts = await contactModel.find({ user: req.user._id }).lean(); // ✅ only user’s contacts
        return res.render("home", { numbers: contacts,username:req.user });
    } catch (err) {
        console.log(err);
        req.flash("error_msg", "Could not fetch contacts");
        return res.redirect("/login");
    }
});

app.get("/delete/:id", async (req, res) => {
    let id = req.params.id;
    await contactModel.findByIdAndDelete({ _id: id });
    req.flash("success_msg", "Number delted Successfuly")
    return res.redirect("/home")
})


async function isLogin(req, res, next) {
    if (!req.cookies.token) {
        req.flash("error_msg", "You need to login");
        return res.redirect("/login")
    }
    try {
        let decode = jwt.verify(req.cookies.token, "shhhh");
        if (!decode) {
            req.flash("error_msg", "first login");
            return res.redirect("/login")
        }
        let user = await userModel.findOne({ email: decode.email }).select("-password");
        if (!user) {
            req.flash("error_msg", "User not found");
            return res.redirect("/login");
        }
        req.user = user;
        return next();
    } catch (error) {
        req.flash("error_msg", "First Login");
        return res.redirect("/login")
    }
}


async function Exist(req, res, next) {
    try {
        const token = req.cookies.token;

        // 🧠 If there's no token, user is not logged in — allow them to see login/signup
        if (!token) {
            return next();
        }

        // 🧠 Try to verify token
        const decoded = jwt.verify(token, "shhhh");
        const user = await userModel.findOne({ email: decoded.email }).select("-password");

        // 🧠 If token is valid and user exists → redirect to home
        if (user) {
            return res.redirect("/home");
        }

        // 🧠 If token is invalid or user not found → let them see login/signup
        return next();
    } catch (err) {
        // Invalid token → clear cookie & continue
        res.clearCookie("token");
        return next();
    }
}


app.listen(PORT, () => console.log(`Server is running on PORT : ${PORT}`));