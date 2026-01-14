/*
    CREATE TABLE SUPPLIERS(
        supplier_id INT PRIMARY KEY AUTO_INCREMENT,
        supplier_name varchar(100),
        contact_number varchar(50)
    );
    CREATE TABLE PRODUCTS(
        product_id INT PRIMARY KEY AUTO_INCREMENT,
        product_name varchar(100),
        price DECIMAL,
        stock_quantity INT,
        supplier_id INT,
        CONSTRAINT fk_supplier_id FOREIGN KEY (supplier_id) REFERENCES SUPPLIERS(supplier_id)
    );
    CREATE TABLE SALES(
        sales_id INT PRIMARY KEY AUTO_INCREMENT,
        quantity_sold INT,
        sale_date DATE,
        product_id INT,
        CONSTRAINT fk_product_id FOREIGN KEY (product_id) REFERENCES PRODUCTS(product_id)
    );

*/

/*

2- Add a column “Category” to the Products table.
ALTER TABLE PRODUCTS ADD category ENUM("Food","Drinks","Other");

3- Remove the “Category” column from Products.
ALTER TABLE PRODUCTS DROP COLUMN category;

4- Change “ContactNumber” column in Suppliers to VARCHAR (15).
ALTER TABLE SUPPLIERS MODIFY contact_number VARCHAR(15);

5- Add a NOT NULL constraint to ProductName. 
ALTER TABLE PRODUCTS MODIFY product_name VARCHAR(100) NOT NULL;

*/

const express = require("express")
const mysql = require("mysql2")
const app = express()

app.use(express.json())

const connection=mysql.createConnection({
    host : "localhost",
    database :"retail",
    user:"root",
    password:""
})
connection.connect((err)=>{
    if(err){
        console.log(err)
    }else{
        console.log("connection successfully")
    }
})


app.post("/suppliers/add_supplier",(req,res)=>{
    let {supplier_name,contact_number}=req.body
    connection.query(`INSERT INTO SUPPLIERS (supplier_name,contact_number) VALUES ('${supplier_name}','${contact_number}')`,(err,result)=>{
        if(err){
            console.log(err)
            res.json({message:"internal server error"})
            return
        }else{
            if(result.affectedRows>0){
                res.json({message:"Add Done"})
            }else{
                res.json({message:"Not Effect"})
            }
        }
    })

})

app.post("/products/add_product",(req,res)=>{
    let {product_name,price,stock_quantity,supplier_id}=req.body
    connection.query(`INSERT INTO PRODUCTS (product_name,price,stock_quantity,supplier_id) VALUES ('${product_name}','${price}','${stock_quantity}','${supplier_id}')`,(err,result)=>{
        if(err){
            console.log(err)
            res.json({message:"internal server error"})
            return
        }else{
            if(result.affectedRows>0){
                res.json({message:"Add Done"})
            }else{
                res.json({message:"Not Effect"})
            }
        }
    })

})

app.post("/sales/add_sales",(req,res)=>{
    let {quantity_sold,sale_date,product_id}=req.body
    connection.query(`INSERT INTO SALES (quantity_sold,sale_date,product_id) VALUES ('${quantity_sold}','${sale_date}','${product_id}')`,(err,result)=>{
        if(err){
            console.log(err)
            res.json({message:"internal server error"})
            return
        }else{
            if(result.affectedRows>0){
                res.json({message:"Add Done"})
            }else{
                res.json({message:"Not Effect"})
            }
        }
    })

})

app.patch("/products/update/:product_id",(req,res)=>{
    let{price}=req.body
    let{product_id}=req.params
    connection.query(`UPDATE PRODUCTS SET price =${price} WHERE product_id=${product_id}`,(err,result)=>{
    if(err){
        console.log(err)
        res.json({message:("internal server error")})
    }else{
        if(result.affectedRows>0){
            res.json({message:"Update Done"})
        }else{
            res.json({message:"Update not successfully"})
        }
    }})
})

app.delete("/products/delete/:product_id",(req,res)=>{
    let{product_id}=req.params
    connection.query(`DELETE FROM PRODUCTS  WHERE product_id=${product_id}`,(err,result)=>{
    if(err){
        console.log(err)
        res.json({message:("internal server error")})
    }else{
        if(result.affectedRows>0){
            res.json({message:"Deleted Done"})
        }else{
            res.json({message:"delete not successfully"})
        }
    }})
})

app.get("/products/get_highest_stock",(req,res)=>{
    connection.query(`SELECT MAX(stock_quantity) as max FROM PRODUCTS`,(err,result)=>{
    if(err){
        console.log(err)
        res.json({message:("internal server error")})
    }else{
        if(result.length>0){
            res.json({message:"Done",result})
        }else{
            res.json({message:"Not Found"})
        }
    }})
})

app.get("/get_total_quantity",(req,res)=>{
    connection.query(`SELECT product_name ,SUM (quantity_sold) as total FROM 
        PRODUCTS p JOIN SALES s ON p.product_id=s.product_id
        GROUP BY p.product_id, p.product_name`,(err,result)=>{
    if(err){
        console.log(err)
        res.json({message:("internal server error")})
    }else{
        if(result.length>0){
            res.json({message:"Done",result})
        }else{
            res.json({message:"Not Found"})
        }
    }})
})

app.get("/suppliers/get_first_name",(req,res)=>{
    connection.query(`SELECT supplier_name FROM SUPPLIERS WHERE supplier_name LIKE 'F%'`,(err,result)=>{
    if(err){
        console.log(err)
        res.json({message:("internal server error")})
    }else{
        if(result.length>0){
            res.json({message:"Done",result})
        }else{
            res.json({message:"Not Found"})
        }
    }})
})

app.get("/all_product_never_sold",(req,res)=>{
    connection.query(`SELECT * FROM PRODUCTS WHERE product_id NOT IN(SELECT product_id FROM SALES)`,(err,result)=>{
    if(err){
        console.log(err)
        res.json({message:("internal server error")})
    }else{
        if(result.length>0){
            res.json({message:"Done",result})
        }else{
            res.json({message:"Not Found"})
        }
    }})
})

app.get("/all_sales",(req,res)=>{
    connection.query(`SELECT product_name, quantity_sold , sale_date  FROM SALES s JOIN PRODUCTS p  ON s.product_id = p.product_id`,(err,result)=>{
    if(err){
        console.log(err)
        res.json({message:("internal server error")})
    }else{
        if(result.length>0){
            res.json({message:"Done",result})
        }else{
            res.json({message:"Not Found"})
        }
    }})
})


/* 
CREATE USER 'store_manager'@'localhost' IDENTIFIED BY 'secure_password'
GRANT SELECT, INSERT, UPDATE ON retail.* TO 'store_manager'@'localhost'
REVOKE UPDATE ON retail.* FROM 'store_manager'@'localhost';
GRANT DELETE ON retail.SALES TO 'store_manager'@'localhost';
FLUSH PRIVILEGES
*/
app.listen(3001,()=>{
    console.log("port successfully")
})