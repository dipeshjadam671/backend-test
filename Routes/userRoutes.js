const express = require('express')

const UserRoutes = express()
const {getUser,updateUser,deleteUser,registerUser,loginUser} = require('../Controller/userController')

UserRoutes.get('/',getUser);
UserRoutes.post('/register',registerUser)
UserRoutes.post('/login',loginUser)
// UserRoutes.post('/',createUser);
UserRoutes.put('/:id',updateUser)
UserRoutes.delete('/:id',deleteUser)


module.exports = UserRoutes