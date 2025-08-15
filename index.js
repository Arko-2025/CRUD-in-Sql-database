const {faker} = require('@faker-js/faker');
const mysql=require('mysql2');
const express=require("express");
const app=express();
const port=3000;
const path=require("path");
const {v4:uuidv4}=require("uuid");
const methodOverride=require("method-override");


app.listen(port,()=>{
    console.log(`server is running on port ${port}`);
});

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"/views"));
app.use(express.static(path.join(__dirname,"/public")));

app.use(express.urlencoded({extended:true}));

app.use(methodOverride("_method"));

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'delta_app',
  password: 'Arka@2027',
});
//RUNNINIG QUERIES
// let q="show TABLES";

// try{
// connection.query(q, (err, result)=> {
//   if (err) throw err;
//   console.log(result);
//   console.log(result.length);
//   console.log(result[0]);
//   console.log(result[1]);
//   });
// }catch(err){
//   console.log(err);
// }
// connection.end();

//INSERTING ONE DATA AT ONCE

// let q1="INSERT INTO USER (ID,USERNAME,EMAIL,PASSWORD) VALUES (?,?,?,?) ";
// let user=["123","123_newuser","abc@gmail.com","abc"];

// try{
// connection.query(q1,user, (err, result)=> {
//   if (err) throw err;
//   console.log(result);
//   });
// }catch(err){
//   console.log(err);
// }
// connection.end();

//INSERTING MULTIPLE ROWS AT ONCE

// let q2="INSERT INTO USER (ID,USERNAME,EMAIL,PASSWORD) VALUES ? ";
// let users=[["123b","123_newuserb","abcd@gmail.com","abcd"],
//             ["123c","123_newuserc","abcde@gmail.com","abcde"]];

// try{
// connection.query(q2,[users], (err, result)=> {
//   if (err) throw err;
//   console.log(result);
//   });
// }catch(err){
//   console.log(err);
// }
// connection.end();

//INSERTING FAKE DATA THROUGH FAKER
let getRandomUser=()=> {
  return [
     faker.string.uuid(),
     faker.internet.username(), // before version 9.1.0, use userName()
     faker.internet.email(),
     faker.internet.password(),
    
  ];
}
// let q2="INSERT INTO USER (ID,USERNAME,EMAIL,PASSWORD) VALUES ? ";
// let data=[];
// for(let i=1;i<=100;i++){
//   data.push(getRandomUser());
// }

// try{
// connection.query(q2,[data], (err, result)=> {
//   if (err) throw err;
//   console.log(result);
//   });
// }catch(err){
//   console.log(err);
// }
// connection.end();

//Home route
app.get("/",(req,res)=>{
  let q=`Select count(*) from user`;
  try{
  connection.query(q, (err, result)=> {
    if (err) throw err;
    let count=result[0]["count(*)"];
    res.render("home.ejs",{count});
    });
  }catch(err){
    console.log(err);
    console.log("some error in db")
  }
})
//Show all Users
app.get("/user",(req,res)=>{
  let q=`Select * from user`;
  try{
  connection.query(q, (err, result)=> {
    if (err) throw err;
    res.render("showuser.ejs",{result});
    });
  }catch(err){
    console.log(err);
    res.send("some error in db")
  }
})
//edit route
app.get("/user/:id/edit",(req,res)=>{
  let {id}=req.params;
  let q=`Select * from user where id='${id}'`;
  try{
  connection.query(q, (err, result)=> {
    if (err) throw err;
    let user=result[0];
    res.render("edit.ejs",{user});
    });
  }catch(err){
    console.log(err);
    res.send("some error in db")
  }
})
// update route
app.patch("/user/:id",(req,res)=>{
  let {id}=req.params;
  let {password:formPass,username:newUsername}=req.body;
  let q=`Select * from user where id='${id}'`;
  try{
  connection.query(q, (err, result)=> {
    if (err) throw err;
    let user=result[0];
    if(formPass!=user.password){
      res.send("wrong password");
    }
    else{
      let q2=`Update user set username='${newUsername}' where id='${id}'`;
      connection.query(q2, (err, result)=> {
        if (err) throw err;
        res.redirect("/user");})
    }
    });
  }catch(err){
    console.log(err);
    res.send("some error in db")
  }
})


app.get("/user/new", (req, res) => {
  res.render("new.ejs");
});

app.post("/user/new", (req, res) => {
  let { username, email, password } = req.body;
  let id = uuidv4();
  //Query to Insert New User
  let q = `INSERT INTO user (id, username, email, password) VALUES ('${id}','${username}','${email}','${password}') `;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      console.log("added new user");
      res.redirect("/user");
    });
  } catch (err) {
    res.send("some error occurred");
  }
});

app.get("/user/:id/delete", (req, res) => {
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];
      res.render("delete.ejs", { user });
    });
  } catch (err) {
    res.send("some error with DB");
  }
});

app.delete("/user/:id/", (req, res) => {
  let { id } = req.params;
  let { password } = req.body;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];

      if (user.password != password) {
        res.send("WRONG Password entered!");
      } else {
        let q2 = `DELETE FROM user WHERE id='${id}'`; //Query to Delete
        connection.query(q2, (err, result) => {
          if (err) throw err;
          else {
            console.log(result);
            console.log("deleted!");
            res.redirect("/user");
          }
        });
      }
    });
  } catch (err) {
    res.send("some error with DB");
  }
});