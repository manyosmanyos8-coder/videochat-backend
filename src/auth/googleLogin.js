const { OAuth2Client } = require('google-auth-library')
const jwt = require('jsonwebtoken')
const pool = require('../config/db')

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

module.exports = async (req, res) => {
  try {
    const { idToken } = req.body

    if (!idToken) {
      return res.status(400).json({ error: 'idToken required' })
    }

    // 1. Verify Google token
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID
    })

    const payload = ticket.getPayload()
    const { sub, email, name, picture } = payload

    // 2. Insert / update user
    const userResult = await pool.query(
      `
      INSERT INTO users (google_id, email, name, avatar_url)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (google_id)
      DO UPDATE SET
        email = EXCLUDED.email,
        name = EXCLUDED.name,
        avatar_url = EXCLUDED.avatar_url
      RETURNING *
      `,
      [sub, email, name, picture]
    )

    const user = userResult.rows[0]

    // 3. Create wallet USER if not exists
    await pool.query(
      `
      INSERT INTO wallets (owner_id, owner_type)
      VALUES ($1, 'USER')
      ON CONFLICT (owner_id, owner_type) DO NOTHING
      `,
      [user.id]
    )

    // 4. Generate JWT
    const token = jwt.sign(
      { uid: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    )

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar_url: user.avatar_url
      }
    })
  } catch (err) {
    console.error(err)
    res.status(401).json({ error: 'Invalid Google token' })
  }
}
