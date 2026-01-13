require('dotenv').config()

const pool = require('./config/db')
const app = require('./app')

// 🔥 DEBUG ROUTE
app.get('/__debug', (req, res) => {
  res.json({
    cwd: process.cwd(),
    __dirname_server: __dirname,
  })
})

// TEST DB CONNECTION
pool.query('SELECT 1')
  .then(() => console.log('✅ DB CONNECTED'))
  .catch(err => console.error('❌ DB ERROR', err))

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
