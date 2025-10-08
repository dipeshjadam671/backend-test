const { data } = require("./data");
const fs = require("fs");

console.log(data.length);


data.map((data) => {
    console.log(data)
})

const jsonData = JSON.stringify(data, null, 2); 

console.log(jsonData);

fs.writeFile("data.json", jsonData, "utf8", (err) => {
  if (err) {
    console.error("Error writing file:", err);
  } else {
    console.log("JSON file has been saved as data.json");
  }
});