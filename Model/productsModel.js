const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({

  catogeries: { 
    type: String, 
    required: true 
},
  id: { 
    type: String, 
    required: true, 
    unique: true 
},
  name: { 
    type: String, 
    required: true 
},
  rating: {
    type:String
  },

  description: {
    type:String
  },

  price: {
    type:String
  },

  image: [String],  

  review: [String]

})

module.exports = mongoose.model('Products',productSchema)

 