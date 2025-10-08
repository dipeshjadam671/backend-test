const express = require('express')
const {getdata} = require('../Controller/productController')
const routes = express.Router()

routes.get('/',getdata)

module.exports = routes