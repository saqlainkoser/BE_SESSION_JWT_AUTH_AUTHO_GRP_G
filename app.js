//Session Based Auth and Autho
const express= require('express');
const session = require("express-session");
const bodyParser = require("body-parser");

const {
    PORT = 5050,
    SESS_LIFETIME =  1000 * 60,
    SESS_SECRET = 'secret',
    SESS_NAME = 'sid'
} = process.env

const app = express()

app.use(bodyParser.urlencoded({extended : true}))

//session Config
app.use(session({
    name : SESS_NAME,
    secret : SESS_SECRET,
    resave : false,
    saveUninitialized : false,
    rolling:true,
    cookie : {
        // maxAge : SESS_LIFETIME,
        expires : new Date(Date.now() +  SESS_LIFETIME)
    }
}))

//need to add DB 
const users = [
    {id:1,name:"shaan",email:"sb@gmail.com",password:"secret",role:"admin"},
    {id:2,name:"raj",email:"r@gmail.com",password:"secret",role:"user"},
    {id:3,name:"neeraj",email:"n@gmail.com",password:"secret",role:"user"}
]

//middleware
//login page ko access karne ki kosish kare toh pehle session check ho

//it will check user's role 
const checkRole=(role)=>{
    return ((req,res,next)=>{
        const {userId} = req.session
        const user = users.find(user => userId === user.id)
        if(user && user.role === role){
           next()
        }
        else{
            res.status(403).send("<h1>Unautorized Access</h1>")
        }
    }
    )
}
 


const redirectLogin = (req,res,next) =>{
    if(!req.session.userId){
        res.redirect("/login")
    }
    else{
        next()
    }
}

const redirectHome = (req,res,next) => {
    if(req.session.userId){
        res.redirect("/home")
    }
    else{
        next()
    }
}


app.get("/",(req,res)=>{
    const {userId} = req.session
 res.send(`
    <h1>Welcome !</h1>
    ${userId ? `
         <a href="/home">Home</a>
         <form action ="/logout"method ="POST" >
            <button>Logout</button>
         </form>
        ` : `
         <a href="/login">Login</a>
    <a href="/Register">Register</a>
        ` } 
    `)
})


app.get("/home",(req,res)=>{
    const {userId} = req.session
    //finding inside DB
    const user = users.find(user => userId === user.id)
    res.send(`
        <h1>Home Page</h1>
        <a href="/">Main</a>
        <ul>
            <li>Name : ${user.name}</li>
            <li>Email :${user.email}</li>
            <li>Role :${user.role}</li>
        </ul>
        <a href="/admin">Admin</a>
        `)
         
})
     
  
app.get("/login",(req,res)=>{
    res.send(`
        <h1>Login</h1>
        <form action="/login" method = "POST" >
            <input type="email" name="email" >Email</input>
            <input type="password" name="password" >Password</input>
            <input type="submit" />
        </form>
        <a href="/register">Register</a>
        `)
})


app.get("/register",(req,res)=>{
    res.send(`
        <h1>Register</h1>
        <form action="/register" method = "POST" >
            <input type="text" name="name" >Name</input>
            <input type="email" name="email" >Email</input>
            <input type="password" name="password" >Password</input>
            <input type="submit" />
        </form>
        <a href="/login">Login</a>
        `)
})

//Admin page
app.get("/admin",checkRole("admin"),(req,res)=>{
    res.send(`<h1>This is admin Page</h1>`)
})


app.post("/login",(req,res)=>{
    const {email,password } = req.body
    console.log(email);
    console.log(password); 
    if(email && password){
        //finding user from db
        const user = users.find(
            user => user.email === email && user.password === password
        )
        console.log(user);
        if(user){
            req.session.userId = user.id
            return res.redirect("/home")
        }
    }
    res.redirect("/login")
})

app.post("/register",(req,res)=>{
    const {name,email,password}=req.body
    const existUser=users.find(user=> email===user.email)
    if(!existUser){
        const newId = users.length + 1
        const newUser = {
            id:newId,
            name:name,
            email:email,
            password:password,
        }
        users.push(newUser)
        req.session.userId = newId
       return res.redirect("/home")
    }   
    res.redirect("/register")
})

app.post("/logout",(req,res)=>{
    req.session.destroy((err)=>{
        if(err){
            return res.redirect("/home")
        }
        res.clearCookie(SESS_NAME)
        res.redirect("/login")
    })
})

app.listen(PORT,()=>{
    console.log(`Sever is running on http://localhost:${PORT}`);
})