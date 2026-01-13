// 🔥 PENANDA KERAS — WAJIB MUNCUL DI TERMINAL
console.log('🔥 APP.JS DARI SRC DIPAKAI 🔥')

const express = require('express')
const cors = require('cors')
const path = require('path')

const app = express()

app.use(cors())
app.use(express.json())

// 🔥 DEBUG PATH STATIC
const staticPath = path.join(__dirname, 'public')
console.log('🔥 STATIC PATH =', staticPath)

// 🔥 STATIC FILES (INI KUNCI)
app.use(express.static(staticPath))

// ==============================
// ROUTES
// ==============================
const googleLogin = require('./auth/googleLogin')

// GOOGLE LOGIN
app.post('/auth/google', googleLogin)

// TEST ROOT
app.get('/', (req, res) => {
  res.send('API RUNNING')
})

module.exports = app
