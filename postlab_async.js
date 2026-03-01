// postlab_json.js
// Purpose: Demonstrate JSON parsing and array filtering methods.

// 1. Imagine this JSON string came from a database or API
const jsonString = ``;

// 2. Parse the JSON string into a native JavaScript Array of Objects
const products = JSON.parse(jsonString);

console.log("--- All Products ---");
console.log(products);

// 3. Function to filter products
function displayFilteredProducts(minPrice) {
    console.log(`\n--- Products over $${minPrice} ---`);
    
    // Array.filter() creates a new array with elements that pass the test
    const filteredProducts = products.filter(product => product.price >= minPrice);
    
    // Loop through the filtered list and display nicely
    filteredProducts.forEach(product => {
        console.log(`Product: ${product.name} | Price: $${product.price}`);
    });
}

// Test the function with a minimum price of 50
displayFilteredProducts(50);