const db = require('../config/db');

// GET /api/products
// Get all products with JOIN category, brand, vehicle_type
const getProducts = async (req, res) => {
    try {
        const query = `
            SELECT 
                p.id, p.name, p.product_code, p.price, p.is_service, p.image, p.quantity, p.sold, p.description, p.created_at,
                c.name as category_name,
                b.name as brand_name,
                v.name as vehicle_type_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            LEFT JOIN brands b ON p.brand_id = b.id
            LEFT JOIN vehicle_types v ON p.vehicle_type_id = v.id
        `;
        const [products] = await db.query(query);
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving products', error: error.message });
    }
};

// GET /api/products/:id
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        const query = `
            SELECT 
                p.id, p.name, p.product_code, p.price, p.is_service, p.image, p.quantity, p.sold, p.description, p.created_at,
                c.name as category_name,
                b.name as brand_name,
                v.name as vehicle_type_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            LEFT JOIN brands b ON p.brand_id = b.id
            LEFT JOIN vehicle_types v ON p.vehicle_type_id = v.id
            WHERE p.id = ?
        `;
        const [[product]] = await db.query(query, [id]);
        if (!product) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving product', error: error.message });
    }
};

const getProductMetaData = async (req, res) => {
    try {
        const [categories] = await db.query('SELECT * FROM categories');
        const [brands] = await db.query('SELECT * FROM brands');
        const [vehicleTypes] = await db.query('SELECT * FROM vehicle_types');
        res.json({ categories, brands, vehicleTypes });
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving meta data', error: error.message });
    }
};

// POST /api/products
// Create product
const createProduct = async (req, res) => {
    try {
        const {
            name, product_code, price, image, quantity, description,
            category_id, brand_id, vehicle_type_id
        } = req.body;

        if (!name || !product_code || price === undefined) {
            return res.status(400).json({ message: 'Name, product_code, and price are required' });
        }

        const query = `
            INSERT INTO products 
            (name, product_code, price, image, quantity, description, category_id, brand_id, vehicle_type_id) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        const [result] = await db.query(query, [
            name, product_code, price, image || null, quantity || 0, description || null, 
            category_id || null, brand_id || null, vehicle_type_id || null
        ]);

        res.status(201).json({
            message: 'Product created successfully',
            productId: result.insertId
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Product code already exists' });
        }
        res.status(500).json({ message: 'Error creating product', error: error.message });
    }
};

// PUT /api/products/:id
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name, product_code, price, image, quantity, description,
            category_id, brand_id, vehicle_type_id
        } = req.body;

        const query = `
            UPDATE products 
            SET name=?, product_code=?, price=?, image=?, quantity=?, description=?, 
                category_id=?, brand_id=?, vehicle_type_id=?
            WHERE id=?
        `;
        
        await db.query(query, [
            name, product_code, price, image || null, quantity || 0, description || null, 
            category_id || null, brand_id || null, vehicle_type_id || null, id
        ]);

        res.json({ message: 'Product updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating product', error: error.message });
    }
};

// DELETE /api/products/:id
const deleteProduct = async (req, res) => {
    const connection = await db.getConnection();
    try {
        const { id } = req.params;
        await connection.beginTransaction();

        // Xóa cart_items tham chiếu trước
        await connection.query('DELETE FROM cart_items WHERE product_id = ?', [id]);
        
        // Xóa order_items tham chiếu (nếu ON DELETE CASCADE không hoạt động)
        await connection.query('DELETE FROM order_items WHERE product_id = ?', [id]);

        // Xóa sản phẩm
        const [result] = await connection.query('DELETE FROM products WHERE id = ?', [id]);
        
        if (result.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Không tìm thấy linh kiện' });
        }

        await connection.commit();
        res.json({ message: 'Xóa linh kiện thành công' });
    } catch (error) {
        await connection.rollback();
        console.error('Delete product error:', error);
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).json({ message: 'Không thể xóa vì linh kiện đang được sử dụng trong đơn hàng' });
        }
        res.status(500).json({ message: 'Lỗi khi xóa linh kiện', error: error.message });
    } finally {
        connection.release();
    }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct, getProductMetaData };
