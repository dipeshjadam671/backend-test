const Products = require("../Model/productsModel");
// const data = require("../data.json");
// console.log(Array.isArray(data)); 


//this function are used for storing the data using insertMany method
// const getProducts = async (req, res) => {
//   try {
//     const result = await Products.insertMany(data);
//     res.status(200).json(result);
//   } catch (error) {
//     console.error("Insert error:", error);
//     res.status(500).json({ message: 'internal server error' });
//   }
// };
const getdata = async (req,res)=>{
    try {
        const product = await Products.find({})
        res.status(200).json(product)
    } catch (error) {
        res.status(500).json({message:'Internal server error'})
    }
}

module.exports = {getdata };
