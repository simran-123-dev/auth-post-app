const express = require("express");
const app = express();

const userModel = require("./models/user");
const postModel = require("./models/post");

const cookieParser = require("cookie-parser");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/* ============== HOME ============== */
app.get("/", (req, res) => {
  res.render("index");
});

/* ============== LOGIN ============== */
app.get("/login", (req, res) => {
  res.render("login");
});

app.post("/login", async (req, res) => {
  let { email, password } = req.body;

  let user = await userModel.findOne({ email });
  if (!user) return res.redirect("/login");

  bcrypt.compare(password, user.password, (err, result) => {
    if (result) {
      let token = jwt.sign(
        { email: user.email, userid: user._id },
        "shhhh"
      );
      res.cookie("token", token);
      return res.redirect("/profile");
    } else {
      return res.redirect("/login");
    }
  });
});

/* ============== REGISTER ============== */
app.post("/register", async (req, res) => {
  let { email, password, username, name, age } = req.body;

  let user = await userModel.findOne({ email });
  if (user) return res.send("User already registered");

  bcrypt.genSalt(10, (err, salt) => {
    bcrypt.hash(password, salt, async (err, hash) => {
      let newUser = await userModel.create({
        username,
        name,
        email,
        age,
        password: hash,
      });

      let token = jwt.sign(
        { email: newUser.email, userid: newUser._id },
        "shhhh"
      );
      res.cookie("token", token);
      return res.redirect("/profile");
    });
  });
});

/* ============== PROFILE (PROTECTED) ============== */
app.get("/profile", isLoggedIn, async (req, res) => {
  let user = await userModel
    .findById(req.user.userid)
    .populate("posts");

  res.render("profile", { user });
});

/* ============== CREATE POST ============== */
app.post("/post", isLoggedIn, async (req, res) => {
  let user = await userModel.findById(req.user.userid);
  let { content } = req.body;

  let post = await postModel.create({
    user: user._id,
    content,
  });

  user.posts.push(post._id);
  await user.save();

  res.redirect("/profile");
});

/* ============== LIKE / UNLIKE (TOGGLE) ============== */
app.get("/like/:id", isLoggedIn, async (req, res) => {
  let post = await postModel.findById(req.params.id);
  let userId = req.user.userid;

  // ObjectId safe comparison
  let index = post.likes.findIndex(
    (id) => id.toString() === userId
  );

  if (index === -1) {
    // LIKE
    post.likes.push(userId);
  } else {
    // UNLIKE
    post.likes.splice(index, 1);
  }

  await post.save();
  res.redirect("/profile");
});


/*===============EDIT=================*/
app.get("/edit/:id", isLoggedIn, async (req, res) => {
  let post = await postModel.findById(req.params.id);

  // only owner can edit
  if (post.user.toString() !== req.user.userid) {
    return res.redirect("/profile");
  }

  res.render("edit", { post });
});

app.post("/edit/:id", isLoggedIn, async (req, res) => {
  let post = await postModel.findById(req.params.id);

  // only owner can update
  if (post.user.toString() !== req.user.userid) {
    return res.redirect("/profile");
  }

  post.content = req.body.content;
  await post.save();

  res.redirect("/profile");
});


/* ============== LOGOUT ============== */
app.get("/logout", (req, res) => {
  res.cookie("token", "");
  res.redirect("/login");
});

/* ============== MIDDLEWARE ============== */
function isLoggedIn(req, res, next) {
  if (!req.cookies.token) return res.redirect("/login");

  try {
    let data = jwt.verify(req.cookies.token, "shhhh");
    req.user = data;
    next();
  } catch (err) {
    return res.redirect("/login");
  }
}

/* ============== SERVER ============== */
app.listen(3000, () => {
  console.log("Server running on port 3000 ✅");
});
