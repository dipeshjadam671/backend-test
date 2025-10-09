const jwt = require('jsonwebtoken')
const JWT_SECRET = 'dipesh@26';

const token_Generator = (user)=>{
    return jwt.sign({
        _id:user._id,
        email:user.email,
    },JWT_SECRET)
}

module.exports = {token_Generator}