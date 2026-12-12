// require('dotenv').config();
// const express = require('express'),
//     mysql = require('mysql2/promise'),
//     session = require('express-session'),
//     bcrypt = require('bcryptjs'),
//     PDFDocument = require('pdfkit'),
//     fs = require('fs'),
//     path = require('path');
// const app = express();
// app.use(express.json({
//     limit: '1mb'
// }));
// const pool = mysql.createPool({
//     host: process.env.DB_HOST || 'localhost',
//     user: process.env.DB_USER || 'root',
//     password: process.env.DB_PASSWORD || '',
//     database: process.env.DB_NAME || 'SalesManagementDB',
//     waitForConnections: true,
//     connectionLimit: 10,
//     decimalNumbers: true,
//     dateStrings: true
// });
// app.use(session({
//     secret: process.env.SESSION_SECRET || 'change-this-before-use',
//     resave: false,
//     saveUninitialized: false,
//     cookie: {
//         httpOnly: true,
//         sameSite: 'strict',
//         secure: process.env.NODE_ENV === 'production',
//         maxAge: 8 * 60 * 60 * 1000
//     }
// }));
// const publicDir = path.join(__dirname, 'public');
// app.use(express.static(publicDir));
// const logs = async (a, e, id, d = '') => {
//     try {
//         await pool.query('INSERT INTO ActivityLogs(ActionType,EntityName,EntityID,Details) VALUES(?,?,?,?)', [a, e, id || null, String(d).slice(0, 255)])
//     } catch (err) {
//         console.error('log error', err.message)
//     }
// };
// const wrap = f => (req, res, next) => Promise.resolve(f(req, res, next)).catch(next),
//     auth = (req, res, next) => req.session.admin ? next() : res.status(401).json({
//         error: 'Please log in.'
//     });
// const positive = v => Number.isInteger(Number(v)) && Number(v) > 0,
//     money = v => Number.isFinite(Number(v)) && Number(v) >= 0;
// app.get('/api/health', wrap(async (req, res) => {
//     await pool.query('SELECT 1');
//     res.json({
//         ok: true
//     })
// }));
// app.get('/api/auth/me', (req, res) => res.json({
//     authenticated: !!req.session.admin,
//     admin: req.session.admin || null
// }));
// // app.post('/api/auth/login',wrap(async(req,res)=>{const {username,password}=req.body||{};if(!username||!password)return res.status(400).json({error:'Username and password required.'});const [[u]]=await pool.query('SELECT AdminID,Username,PasswordHash,DisplayName,IsActive FROM AdminUsers WHERE Username=?',[String(username).trim()]);if(!u||!u.IsActive||!await bcrypt.compare(String(password),u.PasswordHash))return res.status(401).json({error:'Invalid credentials.'});req.session.admin={id:u.AdminID,username:u.Username,name:u.DisplayName};res.json({message:'Logged in',admin:req.session.admin})}));

// app.post('/api/auth/login', wrap(async (req, res) => {
//     const {
//         username,
//         password
//     } = req.body || {};

//     if (!username || !password)
//         return res.status(400).json({
//             error: 'Username and password required.'
//         });

//     const [
//         [u]
//     ] = await pool.query(
//         'SELECT AdminID, Username, PasswordHash, DisplayName, IsActive FROM AdminUsers WHERE Username=?',
//         [String(username).trim()]
//     );

//     if (!u || !u.IsActive || String(password) !== u.PasswordHash)
//         return res.status(401).json({
//             error: 'Invalid credentials.'
//         });

//     req.session.admin = {
//         id: u.AdminID,
//         username: u.Username,
//         name: u.DisplayName
//     };

//     res.json({
//         message: 'Logged in',
//         admin: req.session.admin
//     });
// }));

// app.post('/api/auth/logout', (req, res) => req.session.destroy(err => err ? res.status(500).json({
//     error: 'Logout failed'
// }) : res.json({
//     message: 'Logged out'
// })));
// app.use('/api', (req, res, next) => req.path.startsWith('/auth/') || req.path === '/auth/me' || req.path === '/health' ? next() : auth(req, res, next));
// app.get('/api/lookups', wrap(async (req, res) => {
//     const [categories] = await pool.query('SELECT CategoryID,CategoryName FROM Categories ORDER BY CategoryName');
//     const [suppliers] = await pool.query('SELECT SupplierID,CompanyName FROM Suppliers ORDER BY CompanyName');
//     const [customers] = await pool.query("SELECT CustomerID,CONCAT(FirstName,' ',LastName) CustomerName FROM Customers ORDER BY FirstName");
//     const [employees] = await pool.query("SELECT EmployeeID,CONCAT(FirstName,' ',LastName) EmployeeName FROM Employees WHERE IsActive=1 ORDER BY FirstName");
//     const [shippers] = await pool.query('SELECT ShipperID,CompanyName FROM Shippers ORDER BY CompanyName');
//     const [products] = await pool.query('SELECT ProductID,ProductName,UnitPrice,CostPrice,StockQuantity FROM Products WHERE IsActive=1 ORDER BY ProductName');
//     const [paymentMethods] = await pool.query('SELECT PaymentMethodID,MethodName FROM PaymentMethods WHERE IsActive=1 ORDER BY MethodName');
//     const [expenseCategories] = await pool.query('SELECT ExpenseCategoryID,CategoryName FROM ExpenseCategories ORDER BY CategoryName');
//     res.json({
//         categories,
//         suppliers,
//         customers,
//         employees,
//         shippers,
//         products,
//         paymentMethods,
//         expenseCategories
//     })
// }));
// // Generic CRUD modules, whitelisted to avoid arbitrary table/column access.
// const modules = {
//     customers: {
//         t: 'Customers',
//         id: 'CustomerID',
//         f: ['FirstName', 'LastName', 'Gender', 'Phone', 'Email', 'City', 'RegistrationDate', 'CustomerType'],
//         r: ['FirstName', 'LastName']
//     },
//     employees: {
//         t: 'Employees',
//         id: 'EmployeeID',
//         f: ['FirstName', 'LastName', 'Email', 'Phone', 'JobTitle', 'HireDate', 'Salary', 'IsActive'],
//         r: ['FirstName', 'LastName']
//     },
//     suppliers: {
//         t: 'Suppliers',
//         id: 'SupplierID',
//         f: ['CompanyName', 'ContactPerson', 'Phone', 'Email', 'City', 'Address'],
//         r: ['CompanyName']
//     },
//     categories: {
//         t: 'Categories',
//         id: 'CategoryID',
//         f: ['CategoryName', 'Description'],
//         r: ['CategoryName']
//     },
//     shippers: {
//         t: 'Shippers',
//         id: 'ShipperID',
//         f: ['CompanyName', 'Phone', 'Email'],
//         r: ['CompanyName']
//     },
//     paymentmethods: {
//         t: 'PaymentMethods',
//         id: 'PaymentMethodID',
//         f: ['MethodName', 'IsActive'],
//         r: ['MethodName']
//     },
//     expensecategories: {
//         t: 'ExpenseCategories',
//         id: 'ExpenseCategoryID',
//         f: ['CategoryName', 'Description'],
//         r: ['CategoryName']
//     }
// };
// for (const [k, m] of Object.entries(modules)) {
//     app.get('/api/' + k, wrap(async (req, res) => {
//         const [rows] = await pool.query(`SELECT * FROM ${m.t} ORDER BY ${m.id} DESC`);
//         res.json(rows)
//     }));
//     app.post('/api/' + k, wrap(async (req, res) => {
//         const b = req.body || {};
//         if (m.r.some(x => !String(b[x] ?? '').trim())) return res.status(400).json({
//             error: 'Required fields missing.'
//         });
//         const vals = m.f.map(x => b[x] ?? null);
//         const [r] = await pool.query(`INSERT INTO ${m.t}(${m.f.join(',')}) VALUES(${m.f.map(() => '?').join(',')})`, vals);
//         await logs('Created', m.t, r.insertId);
//         res.status(201).json({
//             id: r.insertId
//         })
//     }));
//     app.put('/api/' + k + '/:id', wrap(async (req, res) => {
//         const b = req.body || {};
//         if (m.r.some(x => !String(b[x] ?? '').trim())) return res.status(400).json({
//             error: 'Required fields missing.'
//         });
//         const [r] = await pool.query(`UPDATE ${m.t} SET ${m.f.map(x => x + '=?').join(',')} WHERE ${m.id}=?`, [...m.f.map(x => b[x] ?? null), req.params.id]);
//         if (!r.affectedRows) return res.status(404).json({
//             error: 'Not found'
//         });
//         await logs('Updated', m.t, req.params.id);
//         res.json({
//             message: 'Updated'
//         })
//     }));
//     app.delete('/api/' + k + '/:id', wrap(async (req, res) => {
//         try {
//             const [r] = await pool.query(`DELETE FROM ${m.t} WHERE ${m.id}=?`, [req.params.id]);
//             if (!r.affectedRows) return res.status(404).json({
//                 error: 'Not found'
//             });
//             await logs('Deleted', m.t, req.params.id);
//             res.json({
//                 message: 'Deleted'
//             })
//         } catch (e) {
//             res.status(409).json({
//                 error: 'This record is referenced by other records and cannot be deleted.'
//             })
//         }
//     }));
// }
// app.get('/api/products', wrap(async (req, res) => {
//     const q = '%' + String(req.query.q || '').slice(0, 100) + '%';
//     const [rows] = await pool.query(`SELECT p.*,c.CategoryName,s.CompanyName Supplier FROM Products p JOIN Categories c USING(CategoryID) JOIN Suppliers s USING(SupplierID) WHERE p.ProductName LIKE ? OR p.SKU LIKE ? OR c.CategoryName LIKE ? OR s.CompanyName LIKE ? ORDER BY p.ProductID DESC`, [q, q, q, q]);
//     res.json(rows)
// }));
// app.post('/api/products', wrap(async (req, res) => {
//     const b = req.body;
//     if (!String(b.ProductName || '').trim() || !positive(b.CategoryID) || !positive(b.SupplierID) || !money(b.UnitPrice) || !money(b.CostPrice || 0) || !Number.isInteger(Number(b.StockQuantity)) || Number(b.StockQuantity) < 0) return res.status(400).json({
//         error: 'Check product details.'
//     });
//     const conn = await pool.getConnection();
//     try {
//         await conn.beginTransaction();
//         const [r] = await conn.query('INSERT INTO Products(ProductName,CategoryID,SupplierID,UnitPrice,CostPrice,StockQuantity,SKU,ReorderLevel) VALUES(?,?,?,?,?,?,?,?)', [b.ProductName, b.CategoryID, b.SupplierID, b.UnitPrice, b.CostPrice || 0, b.StockQuantity, b.SKU || null, b.ReorderLevel || 10]);
//         if (Number(b.StockQuantity) > 0) await conn.query("INSERT INTO StockMovements(ProductID,MovementType,Quantity,ReferenceType,Notes) VALUES(?,'IN',?,'OPENING','Opening inventory')", [r.insertId, b.StockQuantity]);
//         await conn.commit();
//         await logs('Created', 'Product', r.insertId);
//         res.status(201).json({
//             id: r.insertId
//         })
//     } catch (e) {
//         await conn.rollback();
//         throw e
//     } finally {
//         conn.release()
//     }
// }));
// app.put('/api/products/:id', wrap(async (req, res) => {
//     const b = req.body;
//     if (!String(b.ProductName || '').trim() || !positive(b.CategoryID) || !positive(b.SupplierID) || !money(b.UnitPrice) || !money(b.CostPrice || 0)) return res.status(400).json({
//         error: 'Check product details.'
//     });
//     const [r] = await pool.query('UPDATE Products SET ProductName=?,CategoryID=?,SupplierID=?,UnitPrice=?,CostPrice=?,SKU=?,ReorderLevel=?,IsActive=? WHERE ProductID=?', [b.ProductName, b.CategoryID, b.SupplierID, b.UnitPrice, b.CostPrice || 0, b.SKU || null, b.ReorderLevel || 10, b.IsActive === false ? 0 : 1, req.params.id]);
//     if (!r.affectedRows) return res.status(404).json({
//         error: 'Product not found'
//     });
//     await logs('Updated', 'Product', req.params.id);
//     res.json({
//         message: 'Updated'
//     })
// }));
// app.delete('/api/products/:id', wrap(async (req, res) => {
//     await pool.query('UPDATE Products SET IsActive=0 WHERE ProductID=?', [req.params.id]);
//     await logs('Archived', 'Product', req.params.id);
//     res.json({
//         message: 'Product archived'
//     })
// }));
// app.get('/api/inventory', wrap(async (req, res) => {
//     const [r] = await pool.query('SELECT p.ProductID,p.ProductName,p.StockQuantity,p.UnitPrice,p.CostPrice,p.ReorderLevel,c.CategoryName,s.CompanyName Supplier FROM Products p JOIN Categories c USING(CategoryID) JOIN Suppliers s USING(SupplierID) WHERE p.IsActive=1 ORDER BY p.StockQuantity');
//     res.json(r)
// }));
// app.post('/api/inventory/adjust', wrap(async (req, res) => {
//     const {
//         ProductID,
//         Quantity,
//         Notes
//     } = req.body;
//     if (!positive(ProductID) || !Number.isInteger(Number(Quantity)) || Number(Quantity) === 0) return res.status(400).json({
//         error: 'Enter a valid stock adjustment.'
//     });
//     const conn = await pool.getConnection();
//     try {
//         await conn.beginTransaction();
//         const [
//             [p]
//         ] = await conn.query('SELECT StockQuantity FROM Products WHERE ProductID=? FOR UPDATE', [ProductID]);
//         if (!p) throw Error('Product not found');
//         const n = p.StockQuantity + Number(Quantity);
//         if (n < 0) throw Error('Stock cannot become negative');
//         await conn.query('UPDATE Products SET StockQuantity=? WHERE ProductID=?', [n, ProductID]);
//         await conn.query('INSERT INTO StockMovements(ProductID,MovementType,Quantity,ReferenceType,Notes) VALUES(?,?,?,?,?)', [ProductID, Quantity > 0 ? 'IN' : 'OUT', Math.abs(Quantity), 'MANUAL', Notes || 'Manual adjustment']);
//         await conn.commit();
//         await logs('Stock adjusted', 'Product', ProductID, Quantity + ' ' + (Notes || ''));
//         res.json({
//             StockQuantity: n
//         })
//     } catch (e) {
//         await conn.rollback();
//         res.status(400).json({
//             error: e.message
//         })
//     } finally {
//         conn.release()
//     }
// }));
// app.get('/api/orders', wrap(async (req, res) => {
//     const [rows] = await pool.query(`SELECT o.*,CONCAT(c.FirstName,' ',c.LastName) CustomerName,CONCAT(e.FirstName,' ',e.LastName) EmployeeName,s.CompanyName Shipper,COALESCE(SUM(d.Quantity*d.UnitPrice-d.DiscountAmount),0) Total,COUNT(d.OrderDetailID) LineCount FROM Orders o JOIN Customers c USING(CustomerID) JOIN Employees e USING(EmployeeID) JOIN Shippers s USING(ShipperID) LEFT JOIN OrderDetails d USING(OrderID) GROUP BY o.OrderID ORDER BY o.OrderID DESC`);
//     res.json(rows)
// }));
// app.get('/api/orders/:id', wrap(async (req, res) => {
//     const [
//         [order]
//     ] = await pool.query(`SELECT o.*,CONCAT(c.FirstName,' ',c.LastName) CustomerName,c.Phone,c.Email,c.City,CONCAT(e.FirstName,' ',e.LastName) EmployeeName,s.CompanyName Shipper FROM Orders o JOIN Customers c USING(CustomerID) JOIN Employees e USING(EmployeeID) JOIN Shippers s USING(ShipperID) WHERE o.OrderID=?`, [req.params.id]);
//     if (!order) return res.status(404).json({
//         error: 'Order not found'
//     });
//     const [items] = await pool.query('SELECT d.*,p.ProductName FROM OrderDetails d JOIN Products p USING(ProductID) WHERE OrderID=?', [req.params.id]);
//     const [payments] = await pool.query('SELECT p.*,m.MethodName FROM Payments p JOIN PaymentMethods m USING(PaymentMethodID) WHERE OrderID=?', [req.params.id]);
//     res.json({
//         order,
//         items,
//         payments
//     })
// }));
// app.post('/api/orders', wrap(async (req, res) => {
//     const b = req.body;
//     if (!positive(b.CustomerID) || !positive(b.EmployeeID) || !positive(b.ShipperID) || !Array.isArray(b.items) || !b.items.length) return res.status(400).json({
//         error: 'Select customer, employee, shipper and order items.'
//     });
//     const conn = await pool.getConnection();
//     let id;
//     try {
//         await conn.beginTransaction();
//         const [o] = await conn.query("INSERT INTO Orders(CustomerID,EmployeeID,ShipperID,OrderDate,RequiredDate,OrderStatus,DiscountAmount,TaxAmount,Notes) VALUES(?,?,?,CURDATE(),?,'Delivered',?,?,?)", [b.CustomerID, b.EmployeeID, b.ShipperID, b.RequiredDate || null, b.DiscountAmount || 0, b.TaxAmount || 0, b.Notes || null]);
//         id = o.insertId;
//         const merged = {};
//         for (const it of b.items) {
//             const pid = Number(it.ProductID),
//                 qty = Number(it.Quantity);
//             if (!positive(pid) || !Number.isInteger(qty) || qty < 1) throw Error('Invalid item quantity');
//             merged[pid] = (merged[pid] || 0) + qty
//         }
//         for (const [pid, q] of Object.entries(merged)) {
//             const [
//                 [p]
//             ] = await conn.query('SELECT UnitPrice,CostPrice,StockQuantity FROM Products WHERE ProductID=? AND IsActive=1 FOR UPDATE', [pid]);
//             if (!p || p.StockQuantity < q) throw Error('Insufficient stock for product ' + pid);
//             await conn.query('INSERT INTO OrderDetails(OrderID,ProductID,Quantity,UnitPrice,CostPrice) VALUES(?,?,?,?,?)', [id, pid, q, p.UnitPrice, p.CostPrice]);
//             await conn.query('UPDATE Products SET StockQuantity=StockQuantity-? WHERE ProductID=?', [q, pid]);
//             await conn.query("INSERT INTO StockMovements(ProductID,MovementType,Quantity,ReferenceType,ReferenceID,Notes) VALUES(?,'OUT',?,'ORDER',?,'Sale')", [pid, q, id])
//         }
//         await conn.query("INSERT INTO OrderStatusHistory(OrderID,PreviousStatus,NewStatus,ChangedBy,Notes) VALUES(?,NULL,'Delivered',?,'Order created')", [id, b.EmployeeID]);
//         await conn.commit();
//         await logs('Created', 'Order', id);
//         res.status(201).json({
//             OrderID: id
//         })
//     } catch (e) {
//         await conn.rollback();
//         res.status(400).json({
//             error: e.message
//         })
//     } finally {
//         conn.release()
//     }
// }));
// app.patch('/api/orders/:id/status', wrap(async (req, res) => {
//     const status = req.body.status,
//         allowed = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
//     if (!allowed.includes(status)) return res.status(400).json({
//         error: 'Invalid status'
//     });
//     const conn = await pool.getConnection();
//     try {
//         await conn.beginTransaction();
//         const [
//             [o]
//         ] = await conn.query('SELECT OrderStatus,EmployeeID FROM Orders WHERE OrderID=? FOR UPDATE', [req.params.id]);
//         if (!o) throw Error('Order not found');
//         if (o.OrderStatus === 'Cancelled' && status !== 'Cancelled') throw Error('Cancelled orders cannot be reopened');
//         if (status === 'Cancelled' && o.OrderStatus !== 'Cancelled') {
//             const [items] = await conn.query('SELECT ProductID,Quantity FROM OrderDetails WHERE OrderID=?', [req.params.id]);
//             for (const i of items) {
//                 await conn.query('UPDATE Products SET StockQuantity=StockQuantity+? WHERE ProductID=?', [i.Quantity, i.ProductID]);
//                 await conn.query("INSERT INTO StockMovements(ProductID,MovementType,Quantity,ReferenceType,ReferenceID,Notes) VALUES(?,'IN',?,'ORDER',?,'Cancelled order')", [i.ProductID, i.Quantity, req.params.id])
//             }
//         }
//         await conn.query('UPDATE Orders SET OrderStatus=?,ShippedDate=IF(? IN (\'Shipped\',\'Delivered\'),COALESCE(ShippedDate,CURDATE()),ShippedDate) WHERE OrderID=?', [status, status, req.params.id]);
//         await conn.query('INSERT INTO OrderStatusHistory(OrderID,PreviousStatus,NewStatus,ChangedBy,Notes) VALUES(?,?,?,?,?)', [req.params.id, o.OrderStatus, status, o.EmployeeID, 'Status changed']);
//         await conn.commit();
//         await logs('Status changed', 'Order', req.params.id, status);
//         res.json({
//             message: 'Status updated'
//         })
//     } catch (e) {
//         await conn.rollback();
//         res.status(400).json({
//             error: e.message
//         })
//     } finally {
//         conn.release()
//     }
// }));
// app.get('/api/payments', wrap(async (req, res) => {
//     const [rows] = await pool.query('SELECT p.*,m.MethodName FROM Payments p JOIN PaymentMethods m USING(PaymentMethodID) ORDER BY PaymentDate DESC');
//     res.json(rows)
// }));
// app.post('/api/payments', wrap(async (req, res) => {
//     const b = req.body;
//     if (!positive(b.OrderID) || !positive(b.PaymentMethodID) || !money(b.Amount) || Number(b.Amount) <= 0) return res.status(400).json({
//         error: 'Valid order, payment method and amount required.'
//     });
//     const [r] = await pool.query('INSERT INTO Payments(OrderID,PaymentMethodID,Amount,PaymentStatus,TransactionReference,Notes) VALUES(?,?,?,?,?,?)', [b.OrderID, b.PaymentMethodID, b.Amount, b.PaymentStatus || 'Paid', b.TransactionReference || null, b.Notes || null]);
//     await logs('Payment recorded', 'Payment', r.insertId);
//     res.status(201).json({
//         id: r.insertId
//     })
// }));
// app.get('/api/purchases', wrap(async (req, res) => {
//     const [rows] = await pool.query(`SELECT po.*,s.CompanyName Supplier,CONCAT(e.FirstName,' ',e.LastName) EmployeeName FROM PurchaseOrders po JOIN Suppliers s USING(SupplierID) JOIN Employees e USING(EmployeeID) ORDER BY PurchaseOrderID DESC`);
//     res.json(rows)
// }));
// app.post('/api/purchases', wrap(async (req, res) => {
//     const b = req.body;
//     if (!positive(b.SupplierID) || !positive(b.EmployeeID) || !Array.isArray(b.items) || !b.items.length) return res.status(400).json({
//         error: 'Supplier, employee and items required'
//     });
//     const conn = await pool.getConnection();
//     try {
//         await conn.beginTransaction();
//         const [p] = await conn.query('INSERT INTO PurchaseOrders(SupplierID,EmployeeID,PurchaseDate,ExpectedDate,PurchaseStatus,Notes) VALUES(?,?,CURDATE(),?,\'Ordered\',?)', [b.SupplierID, b.EmployeeID, b.ExpectedDate || null, b.Notes || null]);
//         for (const x of b.items) {
//             if (!positive(x.ProductID) || !positive(x.QuantityOrdered) || !money(x.UnitCost)) throw Error('Invalid purchase line');
//             await conn.query('INSERT INTO PurchaseOrderDetails(PurchaseOrderID,ProductID,QuantityOrdered,UnitCost) VALUES(?,?,?,?)', [p.insertId, x.ProductID, x.QuantityOrdered, x.UnitCost])
//         }
//         await conn.commit();
//         await logs('Created', 'PurchaseOrder', p.insertId);
//         res.status(201).json({
//             id: p.insertId
//         })
//     } catch (e) {
//         await conn.rollback();
//         res.status(400).json({
//             error: e.message
//         })
//     } finally {
//         conn.release()
//     }
// }));
// app.post('/api/purchases/:id/receive', wrap(async (req, res) => {
//     const b = req.body || {},
//         items = Array.isArray(b.items) ? b.items : [];
//     const conn = await pool.getConnection();
//     try {
//         await conn.beginTransaction();
//         const [
//             [po]
//         ] = await conn.query('SELECT PurchaseOrderID,PurchaseStatus FROM PurchaseOrders WHERE PurchaseOrderID=? FOR UPDATE', [req.params.id]);
//         if (!po || po.PurchaseStatus === 'Cancelled') throw Error('Purchase order unavailable');
//         for (const x of items) {
//             const qty = Number(x.QuantityReceived);
//             if (!positive(x.PurchaseOrderDetailID) || !Number.isInteger(qty) || qty < 1) throw Error('Invalid received quantity');
//             const [
//                 [line]
//             ] = await conn.query('SELECT ProductID,QuantityOrdered,QuantityReceived FROM PurchaseOrderDetails WHERE PurchaseOrderDetailID=? AND PurchaseOrderID=? FOR UPDATE', [x.PurchaseOrderDetailID, req.params.id]);
//             if (!line || line.QuantityReceived + qty > line.QuantityOrdered) throw Error('Received quantity exceeds ordered quantity');
//             await conn.query('UPDATE PurchaseOrderDetails SET QuantityReceived=QuantityReceived+? WHERE PurchaseOrderDetailID=?', [qty, x.PurchaseOrderDetailID]);
//             await conn.query('UPDATE Products SET StockQuantity=StockQuantity+?,CostPrice=(SELECT UnitCost FROM PurchaseOrderDetails WHERE PurchaseOrderDetailID=?) WHERE ProductID=?', [qty, x.PurchaseOrderDetailID, line.ProductID]);
//             await conn.query("INSERT INTO StockMovements(ProductID,MovementType,Quantity,ReferenceType,ReferenceID,Notes) VALUES(?,'IN',?,'PURCHASE',?,'Purchase received')", [line.ProductID, qty, req.params.id])
//         }
//         const [
//             [stats]
//         ] = await conn.query('SELECT SUM(QuantityOrdered) orderedQty,SUM(QuantityReceived) receivedQty FROM PurchaseOrderDetails WHERE PurchaseOrderID=?', [req.params.id]);
//         await conn.query('UPDATE PurchaseOrders SET PurchaseStatus=?,ReceivedDate=IF(?=0,CURDATE(),ReceivedDate) WHERE PurchaseOrderID=?', [stats.orderedQty === stats.receivedQty ? 'Received' : 'Partial', stats.orderedQty - stats.receivedQty, req.params.id]);
//         await conn.commit();
//         await logs('Received', 'PurchaseOrder', req.params.id);
//         res.json({
//             message: 'Stock received'
//         })
//     } catch (e) {
//         await conn.rollback();
//         res.status(400).json({
//             error: e.message
//         })
//     } finally {
//         conn.release()
//     }
// }));
// app.get('/api/purchase-details/:id', wrap(async (req, res) => {
//     const [rows] = await pool.query('SELECT d.*,p.ProductName FROM PurchaseOrderDetails d JOIN Products p USING(ProductID) WHERE PurchaseOrderID=?', [req.params.id]);
//     res.json(rows)
// }));
// app.get('/api/expenses', wrap(async (req, res) => {
//     const [rows] = await pool.query('SELECT x.*,c.CategoryName,e.FirstName,e.LastName FROM Expenses x JOIN ExpenseCategories c USING(ExpenseCategoryID) JOIN Employees e USING(EmployeeID) ORDER BY ExpenseDate DESC');
//     res.json(rows)
// }));
// app.post('/api/expenses', wrap(async (req, res) => {
//     const b = req.body;
//     if (!positive(b.ExpenseCategoryID) || !positive(b.EmployeeID) || !money(b.Amount) || Number(b.Amount) <= 0 || !b.ExpenseDate) return res.status(400).json({
//         error: 'Valid expense details required'
//     });
//     const [r] = await pool.query('INSERT INTO Expenses(ExpenseCategoryID,EmployeeID,ExpenseDate,Amount,PaymentStatus,VendorName,ReferenceNumber,Description) VALUES(?,?,?,?,?,?,?,?)', [b.ExpenseCategoryID, b.EmployeeID, b.ExpenseDate, b.Amount, b.PaymentStatus || 'Paid', b.VendorName || null, b.ReferenceNumber || null, b.Description || null]);
//     await logs('Created', 'Expense', r.insertId);
//     res.status(201).json({
//         id: r.insertId
//     })
// }));
// app.get('/api/returns', wrap(async (req, res) => {
//     const [rows] = await pool.query(`SELECT r.*,CONCAT(c.FirstName,' ',c.LastName) CustomerName FROM SalesReturns r JOIN Customers c USING(CustomerID) ORDER BY ReturnID DESC`);
//     res.json(rows)
// }));
// app.post('/api/returns', wrap(async (req, res) => {
//     const b = req.body;
//     if (!positive(b.OrderID) || !positive(b.CustomerID) || !positive(b.EmployeeID) || !Array.isArray(b.items) || !b.items.length) return res.status(400).json({
//         error: 'Return details required'
//     });
//     const conn = await pool.getConnection();
//     try {
//         await conn.beginTransaction();
//         const [r] = await conn.query('INSERT INTO SalesReturns(OrderID,CustomerID,EmployeeID,ReturnDate,ReturnReason,ReturnStatus,Resolution) VALUES(?,?,?,CURDATE(),?,\'Approved\',?)', [b.OrderID, b.CustomerID, b.EmployeeID, b.ReturnReason || null, b.Resolution || 'Refund']);
//         let total = 0;
//         for (const x of b.items) {
//             const qty = Number(x.Quantity);
//             if (!positive(x.OrderDetailID) || !positive(qty)) throw Error('Invalid return line');
//             const [
//                 [od]
//             ] = await conn.query('SELECT ProductID,Quantity,UnitPrice FROM OrderDetails WHERE OrderDetailID=? AND OrderID=?', [x.OrderDetailID, b.OrderID]);
//             if (!od) throw Error('Order line not found');
//             const [
//                 [returned]
//             ] = await conn.query('SELECT COALESCE(SUM(Quantity),0) alreadyReturned FROM ReturnDetails WHERE OrderDetailID=?', [x.OrderDetailID]);
//             if (Number(returned.alreadyReturned) + qty > od.Quantity) throw Error('Return quantity exceeds sold quantity less previous returns');
//             const amount = qty * od.UnitPrice;
//             total += amount;
//             await conn.query('INSERT INTO ReturnDetails(ReturnID,OrderDetailID,ProductID,Quantity,RefundAmount) VALUES(?,?,?,?,?)', [r.insertId, x.OrderDetailID, od.ProductID, qty, amount]);
//             await conn.query('UPDATE Products SET StockQuantity=StockQuantity+? WHERE ProductID=?', [qty, od.ProductID]);
//             await conn.query("INSERT INTO StockMovements(ProductID,MovementType,Quantity,ReferenceType,ReferenceID,Notes) VALUES(?,'IN',?,'RETURN',?,'Return restocked')", [od.ProductID, qty, r.insertId])
//         }
//         await conn.query('UPDATE SalesReturns SET RefundAmount=? WHERE ReturnID=?', [total, r.insertId]);
//         await conn.commit();
//         await logs('Created', 'Return', r.insertId);
//         res.status(201).json({
//             id: r.insertId,
//             refund: total
//         })
//     } catch (e) {
//         await conn.rollback();
//         res.status(400).json({
//             error: e.message
//         })
//     } finally {
//         conn.release()
//     }
// }));
// app.get('/api/targets', wrap(async (req, res) => {
//     const [r] = await pool.query(`SELECT t.*,CONCAT(e.FirstName,' ',e.LastName) EmployeeName FROM SalesTargets t JOIN Employees e USING(EmployeeID) ORDER BY TargetMonth DESC`);
//     res.json(r)
// }));
// app.post('/api/targets', wrap(async (req, res) => {
//     const b = req.body;
//     if (!positive(b.EmployeeID) || !b.TargetMonth || !money(b.TargetAmount)) return res.status(400).json({
//         error: 'Valid target required'
//     });
//     const [r] = await pool.query('INSERT INTO SalesTargets(EmployeeID,TargetMonth,TargetAmount,AchievedAmount) VALUES(?,?,?,0) ON DUPLICATE KEY UPDATE TargetAmount=VALUES(TargetAmount)', [b.EmployeeID, b.TargetMonth, b.TargetAmount]);
//     res.status(201).json({
//         message: 'Target saved'
//     })
// }));
// app.get('/api/interactions', wrap(async (req, res) => {
//     const [r] = await pool.query(`SELECT i.*,CONCAT(c.FirstName,' ',c.LastName) CustomerName,CONCAT(e.FirstName,' ',e.LastName) EmployeeName FROM CustomerInteractions i JOIN Customers c USING(CustomerID) JOIN Employees e USING(EmployeeID) ORDER BY InteractionDate DESC`);
//     res.json(r)
// }));
// app.post('/api/interactions', wrap(async (req, res) => {
//     const b = req.body;
//     if (!positive(b.CustomerID) || !positive(b.EmployeeID) || !b.InteractionDate || !b.InteractionType) return res.status(400).json({
//         error: 'Interaction details required'
//     });
//     const [r] = await pool.query('INSERT INTO CustomerInteractions(CustomerID,EmployeeID,InteractionType,InteractionDate,Subject,Description,FollowUpDate,InteractionStatus) VALUES(?,?,?,?,?,?,?,?)', [b.CustomerID, b.EmployeeID, b.InteractionType, b.InteractionDate, b.Subject || null, b.Description || null, b.FollowUpDate || null, b.InteractionStatus || 'Open']);
//     res.status(201).json({
//         id: r.insertId
//     })
// }));
// app.get('/api/dashboard', wrap(async (req, res) => {
//     const from = req.query.from || '2000-01-01',
//         to = req.query.to || '2099-12-31';
//     const [
//         [totals]
//     ] = await pool.query(`SELECT (SELECT COUNT(*) FROM Products WHERE IsActive=1) products,(SELECT COUNT(*) FROM Customers) customers,(SELECT COUNT(*) FROM Orders) orders,(SELECT COALESCE(SUM(d.Quantity*d.UnitPrice-d.DiscountAmount),0) FROM Orders o JOIN OrderDetails d USING(OrderID) WHERE o.OrderStatus<>'Cancelled' AND o.OrderDate BETWEEN ? AND ?) revenue,(SELECT COUNT(*) FROM Orders WHERE OrderStatus IN ('Pending','Processing')) pending,(SELECT COALESCE(SUM(StockQuantity*CostPrice),0) FROM Products WHERE IsActive=1) stockValue`, [from, to]);
//     const [
//         [today]
//     ] = await pool.query("SELECT COALESCE(SUM(d.Quantity*d.UnitPrice-d.DiscountAmount),0) revenue,COUNT(DISTINCT o.OrderID) orders FROM Orders o JOIN OrderDetails d USING(OrderID) WHERE o.OrderDate=CURDATE() AND o.OrderStatus<>'Cancelled'");
//     const [
//         [profit]
//     ] = await pool.query('SELECT COALESCE(SUM(d.Quantity*(d.UnitPrice-d.CostPrice)-d.DiscountAmount),0) grossProfit FROM Orders o JOIN OrderDetails d USING(OrderID) WHERE o.OrderStatus<>\'Cancelled\' AND o.OrderDate BETWEEN ? AND ?', [from, to]);
//     const [
//         [expense]
//     ] = await pool.query('SELECT COALESCE(SUM(Amount),0) expenses FROM Expenses WHERE ExpenseDate BETWEEN ? AND ? AND PaymentStatus=\'Paid\'', [from, to]);
//     const [monthly] = await pool.query("SELECT DATE_FORMAT(OrderDate,'%Y-%m') month,SUM(d.Quantity*d.UnitPrice-d.DiscountAmount) revenue FROM Orders o JOIN OrderDetails d USING(OrderID) WHERE o.OrderStatus<>'Cancelled' AND OrderDate BETWEEN ? AND ? GROUP BY month ORDER BY month", [from, to]);
//     const [categories] = await pool.query('SELECT c.CategoryName name,SUM(d.Quantity*d.UnitPrice-d.DiscountAmount) value FROM OrderDetails d JOIN Orders o USING(OrderID) JOIN Products p USING(ProductID) JOIN Categories c USING(CategoryID) WHERE o.OrderStatus<>\'Cancelled\' AND o.OrderDate BETWEEN ? AND ? GROUP BY c.CategoryID', [from, to]);
//     const [topProducts] = await pool.query('SELECT p.ProductName name,SUM(d.Quantity) units FROM OrderDetails d JOIN Orders o USING(OrderID) JOIN Products p USING(ProductID) WHERE o.OrderStatus<>\'Cancelled\' AND o.OrderDate BETWEEN ? AND ? GROUP BY p.ProductID ORDER BY units DESC LIMIT 6', [from, to]);
//     const [recentOrders] = await pool.query("SELECT o.OrderID,o.OrderDate,o.OrderStatus,CONCAT(c.FirstName,' ',c.LastName) CustomerName,SUM(d.Quantity*d.UnitPrice-d.DiscountAmount) Total FROM Orders o JOIN Customers c USING(CustomerID) JOIN OrderDetails d USING(OrderID) GROUP BY o.OrderID ORDER BY o.OrderID DESC LIMIT 8");
//     const [lowStock] = await pool.query('SELECT ProductID,ProductName,StockQuantity,UnitPrice,ReorderLevel FROM Products WHERE IsActive=1 AND StockQuantity<=ReorderLevel ORDER BY StockQuantity LIMIT 12');
//     res.json({
//         totals,
//         today,
//         profit: profit.grossProfit - expense.expenses,
//         monthly,
//         categories,
//         topProducts,
//         recentOrders,
//         lowStock
//     })
// }));
// app.get('/api/reports', wrap(async (req, res) => {
//     const from = req.query.from || '2000-01-01',
//         to = req.query.to || '2099-12-31';
//     const [rows] = await pool.query(`SELECT o.OrderID,o.OrderDate,o.OrderStatus,CONCAT(c.FirstName,' ',c.LastName) CustomerName,p.ProductName,d.Quantity,d.UnitPrice,d.CostPrice,d.DiscountAmount,(d.Quantity*d.UnitPrice-d.DiscountAmount) LineTotal,(d.Quantity*(d.UnitPrice-d.CostPrice)-d.DiscountAmount) Profit FROM Orders o JOIN Customers c USING(CustomerID) JOIN OrderDetails d USING(OrderID) JOIN Products p USING(ProductID) WHERE o.OrderDate BETWEEN ? AND ? AND o.OrderStatus<>'Cancelled' ORDER BY o.OrderDate DESC`, [from, to]);
//     res.json(rows)
// }));
// app.get('/api/activity', wrap(async (req, res) => {
//     const [r] = await pool.query('SELECT * FROM ActivityLogs WHERE CreatedAt>=DATE_SUB(NOW(),INTERVAL 30 DAY) ORDER BY CreatedAt DESC LIMIT 500');
//     res.json(r)
// }));
// app.get('/api/history', wrap(async (req, res) => {
//     const [a] = await pool.query(
//     'SELECT * FROM ActivityLogs ORDER BY CreatedAt DESC'
// );

// const [h] = await pool.query(
//     'SELECT * FROM OrderStatusHistory ORDER BY ChangeDate DESC'
// );
//     res.json({
//         activity: a,
//         status: h
//     })
// }));
// app.delete('/api/history', wrap(async (req, res) => {
//     const {
//         from,
//         to,
//         kind
//     } = req.body;
//     if (!from || !to || !['activity', 'status', 'both'].includes(kind)) return res.status(400).json({
//         error: 'Select date range and history type'
//     });
//     const conn = await pool.getConnection();
//     try {
//         await conn.beginTransaction();
//         let a = 0,
//             h = 0;
//         if (kind === 'activity' || kind === 'both') {
//             const [r] = await conn.query('DELETE FROM ActivityLogs WHERE CreatedAt BETWEEN ? AND DATE_ADD(?,INTERVAL 1 DAY)', [from, to]);
//             a = r.affectedRows
//         }
//         if (kind === 'status' || kind === 'both') {
//             const [r] = await conn.query('DELETE FROM OrderStatusHistory WHERE ChangeDate BETWEEN ? AND DATE_ADD(?,INTERVAL 1 DAY)', [from, to]);
//             h = r.affectedRows
//         }
//         await conn.commit();
//         res.json({
//             activityDeleted: a,
//             statusDeleted: h
//         })
//     } catch (e) {
//         await conn.rollback();
//         throw e
//     } finally {
//         conn.release()
//     }
// }));


// // Delete individually selected history records
// app.delete('/api/history/selected', wrap(async (req, res) => {
//     const { activityIds = [], statusIds = [] } = req.body || {};

//     const validIds = ids =>
//         Array.isArray(ids) &&
//         ids.every(id =>
//             Number.isSafeInteger(Number(id)) &&
//             Number(id) > 0
//         );

//     if (!validIds(activityIds) || !validIds(statusIds)) {
//         return res.status(400).json({
//             error: 'Invalid history selection.'
//         });
//     }

//     if (activityIds.length + statusIds.length === 0) {
//         return res.status(400).json({
//             error: 'Please select at least one history record.'
//         });
//     }

//     const conn = await pool.getConnection();

//     try {
//         await conn.beginTransaction();

//         let activityDeleted = 0;
//         let statusDeleted = 0;

//         if (activityIds.length > 0) {
//             const placeholders = activityIds.map(() => '?').join(',');

//             const [result] = await conn.query(
//                 `DELETE FROM ActivityLogs
//                  WHERE ActivityID IN (${placeholders})`,
//                 activityIds
//             );

//             activityDeleted = result.affectedRows;
//         }

//         if (statusIds.length > 0) {
//             const placeholders = statusIds.map(() => '?').join(',');

//             const [result] = await conn.query(
//                 `DELETE FROM OrderStatusHistory
//                  WHERE HistoryID IN (${placeholders})`,
//                 statusIds
//             );

//             statusDeleted = result.affectedRows;
//         }

//         await conn.commit();

//         res.json({
//             message: 'Selected history deleted successfully.',
//             activityDeleted,
//             statusDeleted
//         });

//     } catch (error) {
//         await conn.rollback();
//         throw error;
//     } finally {
//         conn.release();
//     }
// }));

// // Ye upr wla function gpt sy lia he problems remove krni hein abi

// const invoiceDir = path.join(__dirname, 'invoices');
// app.get('/api/orders/:id/invoice', wrap(async (req, res) => {
//     const id = req.params.id;
//     const [
//         [o]
//     ] = await pool.query(`SELECT o.*,CONCAT(c.FirstName,' ',c.LastName) CustomerName,c.Phone,c.Email,c.City,CONCAT(e.FirstName,' ',e.LastName) EmployeeName FROM Orders o JOIN Customers c USING(CustomerID) JOIN Employees e USING(EmployeeID) WHERE OrderID=?`, [id]);
//     if (!o) return res.status(404).json({
//         error: 'Order not found'
//     });
//     const [items] = await pool.query('SELECT p.ProductName,d.Quantity,d.UnitPrice,d.DiscountAmount FROM OrderDetails d JOIN Products p USING(ProductID) WHERE OrderID=?', [id]);
//     const [payments] = await pool.query('SELECT p.Amount,p.PaymentStatus,m.MethodName FROM Payments p JOIN PaymentMethods m USING(PaymentMethodID) WHERE OrderID=?', [id]);
//     const subtotal = items.reduce((s, x) => s + Number(x.Quantity) * Number(x.UnitPrice) - Number(x.DiscountAmount), 0);
//     const grandTotal = subtotal - Number(o.DiscountAmount || 0) + Number(o.TaxAmount || 0);
//     const paid = payments.reduce((s, x) => s + (x.PaymentStatus === 'Paid' ? Number(x.Amount) : 0), 0);
//     res.setHeader('Content-Type', 'application/pdf');
//     res.setHeader('Content-Disposition', `inline; filename="invoice-${id}.pdf"`);
//     const doc = new PDFDocument({
//         margin: 48,
//         size: 'A4'
//     });
//     doc.pipe(res);
//     doc.fontSize(22).fillColor('#f47b38').text(process.env.BUSINESS_NAME || 'Sales Insights & Business Analytics');
//     doc.moveDown(.5);
//     doc.fillColor('#111827').fontSize(18).text('INVOICE');
//     doc.fontSize(10).text(`Invoice / Order #: ${id}`).text(`Date: ${o.OrderDate}`).text(`Status: ${o.OrderStatus}`).moveDown();
//     doc.fontSize(12).text('Bill To', {
//         underline: true
//     });
//     doc.fontSize(10).text(o.CustomerName).text(o.Phone || '').text(o.Email || '').text(o.City || '').moveDown();
//     doc.fontSize(10).text('Product', 48, 260).text('Qty', 340, 260).text('Unit price', 400, 260).text('Total', 500, 260);
//     doc.moveTo(48, 276).lineTo(550, 276).stroke();
//     let y = 286;
//     for (const x of items) {
//         const line = Number(x.Quantity) * Number(x.UnitPrice) - Number(x.DiscountAmount);
//         doc.text(x.ProductName, 48, y, {
//             width: 280
//         }).text(String(x.Quantity), 340, y).text(Number(x.UnitPrice).toFixed(2), 400, y).text(line.toFixed(2), 500, y);
//         y += 22
//     }
//     doc.moveTo(48, y + 5).lineTo(550, y + 5).stroke();
//     doc.fontSize(10).text(`Subtotal: Rs. ${subtotal.toFixed(2)}`, 370, y + 18, {
//         align: 'right'
//     });
//     doc.text(`Discount: Rs. ${Number(o.DiscountAmount || 0).toFixed(2)} | Tax: Rs. ${Number(o.TaxAmount || 0).toFixed(2)}`, 370, y + 34, {
//         align: 'right'
//     });
//     doc.fontSize(12).text(`Grand total: Rs. ${grandTotal.toFixed(2)}`, 370, y + 50, {
//         align: 'right'
//     });
//     // doc.fontSize(10).text(`Paid: Rs. ${paid.toFixed(2)} | Balance: Rs. ${(grandTotal - paid).toFixed(2)}`, 370, y + 72, {
//     doc.fontSize(10).text(`Balance: Rs. ${(grandTotal - paid).toFixed(2)}`, 370, y + 72, {
//     align: 'right'
//     });
//     doc.moveDown(4).text('Thank you for your business!', {
//         align: 'center'
//     });
//     doc.end()
// }));
// // Cleanup is safe: only audit and status-history records, never financial/business records.
// async function pruneHistory() {
//     try {
//         await pool.query('DELETE FROM ActivityLogs WHERE CreatedAt<NOW()-INTERVAL 30 DAY');
//         await pool.query('DELETE FROM OrderStatusHistory WHERE ChangeDate<NOW()-INTERVAL 30 DAY')
//     } catch (e) {
//         console.error('history cleanup', e.message)
//     }
// }
// app.use((err, req, res, next) => {
//     console.error(err);
//     if (res.headersSent) return next(err);
//     res.status(500).json({
//         error: process.env.NODE_ENV === 'production' ? 'Server error' : err.message || 'Unexpected error'
//     })
// });
// const PORT = Number(process.env.PORT) || 3000;
// app.listen(PORT, async () => {
//     console.log(`Sales Insights running at http://localhost:${PORT}`);
//     await pruneHistory();
//     setInterval(pruneHistory, 24 * 60 * 60 * 1000)
// });







require('dotenv').config();
const express = require('express'),
    mysql = require('mysql2/promise'),
    session = require('express-session'),
    bcrypt = require('bcryptjs'),
    PDFDocument = require('pdfkit'),
    fs = require('fs'),
    path = require('path');
const app = express();
app.use(express.json({
    limit: '1mb'
}));
// const pool = mysql.createPool({
//     host: process.env.DB_HOST || 'localhost',
//     user: process.env.DB_USER || 'root',
//     password: process.env.DB_PASSWORD || '',
//     database: process.env.DB_NAME || 'SalesManagementDB',
//     waitForConnections: true,
//     connectionLimit: 10,
//     decimalNumbers: true,
//     dateStrings: true
// });

// const pool = mysql.createPool({
//     host: process.env.DB_HOST || 'localhost',
//     port: Number(process.env.DB_PORT) || 3306,
//     user: process.env.DB_USER || 'root',
//     password: process.env.DB_PASSWORD || '',
//     database: process.env.DB_NAME || 'SalesManagementDB',
//     waitForConnections: true,
//     connectionLimit: 10,
//     decimalNumbers: true,
//     dateStrings: true
// });


const pool = mysql.createPool({
    host: process.env.DB_HOST || process.env.MYSQLHOST || 'localhost',
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT || 3306),
    user: process.env.DB_USER || process.env.MYSQLUSER || 'root',
    password: process.env.DB_PASSWORD ?? process.env.MYSQLPASSWORD ?? '',
    database: process.env.DB_NAME || process.env.MYSQLDATABASE || 'salesmanagementdb',
    waitForConnections: true,
    connectionLimit: 10,
    decimalNumbers: true,
    dateStrings: true,
    connectTimeout: 15000
});



const isProduction = process.env.NODE_ENV === 'production';

const dbConfig = {
    host: process.env.DB_HOST || process.env.MYSQLHOST || (isProduction ? undefined : 'localhost'),
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT || 3306),
    user: process.env.DB_USER || process.env.MYSQLUSER || (isProduction ? undefined : 'root'),
    password: process.env.DB_PASSWORD ?? process.env.MYSQLPASSWORD ?? '',
    database: process.env.DB_NAME || process.env.MYSQLDATABASE || (isProduction ? undefined : 'SalesManagementDB'),
    waitForConnections: true,
    connectionLimit: 10,
    decimalNumbers: true,
    dateStrings: true,
    connectTimeout: 15000
};

if (!dbConfig.host || !dbConfig.user || !dbConfig.database) {
    throw new Error('Database configuration missing. Check Railway DB environment variables.');
}

const pool = mysql.createPool(dbConfig);

app.set('trust proxy', 1);

app.use(session({
    secret: process.env.SESSION_SECRET || 'change-this-before-use',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 8 * 60 * 60 * 1000
    }
}));
const publicDir = path.join(__dirname, 'public');
app.use(express.static(publicDir));
const logs = async (a, e, id, d = '') => {
    try {
        await pool.query('INSERT INTO ActivityLogs(ActionType,EntityName,EntityID,Details) VALUES(?,?,?,?)', [a, e, id || null, String(d).slice(0, 255)])
    } catch (err) {
        console.error('log error', err.message)
    }
};
const wrap = f => (req, res, next) => Promise.resolve(f(req, res, next)).catch(next),
    auth = (req, res, next) => req.session.admin ? next() : res.status(401).json({
        error: 'Please log in.'
    });
const positive = v => Number.isInteger(Number(v)) && Number(v) > 0,
    money = v => Number.isFinite(Number(v)) && Number(v) >= 0;
app.get('/api/health', wrap(async (req, res) => {
    await pool.query('SELECT 1');
    res.json({
        ok: true
    })
}));
app.get('/api/auth/me', (req, res) => res.json({
    authenticated: !!req.session.admin,
    admin: req.session.admin || null
}));
// app.post('/api/auth/login',wrap(async(req,res)=>{const {username,password}=req.body||{};if(!username||!password)return res.status(400).json({error:'Username and password required.'});const [[u]]=await pool.query('SELECT AdminID,Username,PasswordHash,DisplayName,IsActive FROM AdminUsers WHERE Username=?',[String(username).trim()]);if(!u||!u.IsActive||!await bcrypt.compare(String(password),u.PasswordHash))return res.status(401).json({error:'Invalid credentials.'});req.session.admin={id:u.AdminID,username:u.Username,name:u.DisplayName};res.json({message:'Logged in',admin:req.session.admin})}));

app.post('/api/auth/login', wrap(async (req, res) => {
    const {
        username,
        password
    } = req.body || {};

    if (!username || !password)
        return res.status(400).json({
            error: 'Username and password required.'
        });

    const [
        [u]
    ] = await pool.query(
        'SELECT AdminID, Username, PasswordHash, DisplayName, IsActive FROM AdminUsers WHERE Username=?',
        [String(username).trim()]
    );

    if (!u || !u.IsActive || String(password) !== u.PasswordHash)
        return res.status(401).json({
            error: 'Invalid credentials.'
        });

    req.session.admin = {
        id: u.AdminID,
        username: u.Username,
        name: u.DisplayName
    };

    res.json({
        message: 'Logged in',
        admin: req.session.admin
    });
}));

app.post('/api/auth/logout', (req, res) => req.session.destroy(err => err ? res.status(500).json({
    error: 'Logout failed'
}) : res.json({
    message: 'Logged out'
})));
app.use('/api', (req, res, next) => req.path.startsWith('/auth/') || req.path === '/auth/me' || req.path === '/health' ? next() : auth(req, res, next));
app.get('/api/lookups', wrap(async (req, res) => {
    const [categories] = await pool.query('SELECT CategoryID,CategoryName FROM Categories ORDER BY CategoryName');
    const [suppliers] = await pool.query('SELECT SupplierID,CompanyName FROM Suppliers ORDER BY CompanyName');
    const [customers] = await pool.query("SELECT CustomerID,CONCAT(FirstName,' ',LastName) CustomerName FROM Customers ORDER BY FirstName");
    const [employees] = await pool.query("SELECT EmployeeID,CONCAT(FirstName,' ',LastName) EmployeeName FROM Employees WHERE IsActive=1 ORDER BY FirstName");
    const [shippers] = await pool.query('SELECT ShipperID,CompanyName FROM Shippers ORDER BY CompanyName');
    const [products] = await pool.query('SELECT ProductID,ProductName,UnitPrice,CostPrice,StockQuantity FROM Products WHERE IsActive=1 ORDER BY ProductName');
    const [paymentMethods] = await pool.query('SELECT PaymentMethodID,MethodName FROM PaymentMethods WHERE IsActive=1 ORDER BY MethodName');
    const [expenseCategories] = await pool.query('SELECT ExpenseCategoryID,CategoryName FROM ExpenseCategories ORDER BY CategoryName');
    res.json({
        categories,
        suppliers,
        customers,
        employees,
        shippers,
        products,
        paymentMethods,
        expenseCategories
    })
}));
// Generic CRUD modules, whitelisted to avoid arbitrary table/column access.
const modules = {
    customers: {
        t: 'Customers',
        id: 'CustomerID',
        f: ['FirstName', 'LastName', 'Gender', 'Phone', 'Email', 'City', 'RegistrationDate', 'CustomerType'],
        r: ['FirstName', 'LastName']
    },
    employees: {
        t: 'Employees',
        id: 'EmployeeID',
        f: ['FirstName', 'LastName', 'Email', 'Phone', 'JobTitle', 'HireDate', 'Salary', 'IsActive'],
        r: ['FirstName', 'LastName']
    },
    suppliers: {
        t: 'Suppliers',
        id: 'SupplierID',
        f: ['CompanyName', 'ContactPerson', 'Phone', 'Email', 'City', 'Address'],
        r: ['CompanyName']
    },
    categories: {
        t: 'Categories',
        id: 'CategoryID',
        f: ['CategoryName', 'Description'],
        r: ['CategoryName']
    },
    shippers: {
        t: 'Shippers',
        id: 'ShipperID',
        f: ['CompanyName', 'Phone', 'Email'],
        r: ['CompanyName']
    },
    paymentmethods: {
        t: 'PaymentMethods',
        id: 'PaymentMethodID',
        f: ['MethodName', 'IsActive'],
        r: ['MethodName']
    },
    expensecategories: {
        t: 'ExpenseCategories',
        id: 'ExpenseCategoryID',
        f: ['CategoryName', 'Description'],
        r: ['CategoryName']
    }
};
for (const [k, m] of Object.entries(modules)) {
    app.get('/api/' + k, wrap(async (req, res) => {
        const [rows] = await pool.query(`SELECT * FROM ${m.t} ORDER BY ${m.id} DESC`);
        res.json(rows)
    }));
    app.post('/api/' + k, wrap(async (req, res) => {
        const b = req.body || {};
        if (m.r.some(x => !String(b[x] ?? '').trim())) return res.status(400).json({
            error: 'Required fields missing.'
        });
        const vals = m.f.map(x => b[x] ?? null);
        const [r] = await pool.query(`INSERT INTO ${m.t}(${m.f.join(',')}) VALUES(${m.f.map(() => '?').join(',')})`, vals);
        await logs('Created', m.t, r.insertId);
        res.status(201).json({
            id: r.insertId
        })
    }));
    app.put('/api/' + k + '/:id', wrap(async (req, res) => {
        const b = req.body || {};
        if (m.r.some(x => !String(b[x] ?? '').trim())) return res.status(400).json({
            error: 'Required fields missing.'
        });
        const [r] = await pool.query(`UPDATE ${m.t} SET ${m.f.map(x => x + '=?').join(',')} WHERE ${m.id}=?`, [...m.f.map(x => b[x] ?? null), req.params.id]);
        if (!r.affectedRows) return res.status(404).json({
            error: 'Not found'
        });
        await logs('Updated', m.t, req.params.id);
        res.json({
            message: 'Updated'
        })
    }));
    app.delete('/api/' + k + '/:id', wrap(async (req, res) => {
        try {
            const [r] = await pool.query(`DELETE FROM ${m.t} WHERE ${m.id}=?`, [req.params.id]);
            if (!r.affectedRows) return res.status(404).json({
                error: 'Not found'
            });
            await logs('Deleted', m.t, req.params.id);
            res.json({
                message: 'Deleted'
            })
        } catch (e) {
            res.status(409).json({
                error: 'This record is referenced by other records and cannot be deleted.'
            })
        }
    }));
}
app.get('/api/products', wrap(async (req, res) => {
    const q = '%' + String(req.query.q || '').slice(0, 100) + '%';
    const [rows] = await pool.query(`SELECT p.*,c.CategoryName,s.CompanyName Supplier FROM Products p JOIN Categories c USING(CategoryID) JOIN Suppliers s USING(SupplierID) WHERE p.ProductName LIKE ? OR p.SKU LIKE ? OR c.CategoryName LIKE ? OR s.CompanyName LIKE ? ORDER BY p.ProductID DESC`, [q, q, q, q]);
    res.json(rows)
}));
app.post('/api/products', wrap(async (req, res) => {
    const b = req.body;
    if (!String(b.ProductName || '').trim() || !positive(b.CategoryID) || !positive(b.SupplierID) || !money(b.UnitPrice) || !money(b.CostPrice || 0) || !Number.isInteger(Number(b.StockQuantity)) || Number(b.StockQuantity) < 0) return res.status(400).json({
        error: 'Check product details.'
    });
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const [r] = await conn.query('INSERT INTO Products(ProductName,CategoryID,SupplierID,UnitPrice,CostPrice,StockQuantity,SKU,ReorderLevel) VALUES(?,?,?,?,?,?,?,?)', [b.ProductName, b.CategoryID, b.SupplierID, b.UnitPrice, b.CostPrice || 0, b.StockQuantity, b.SKU || null, b.ReorderLevel || 10]);
        if (Number(b.StockQuantity) > 0) await conn.query("INSERT INTO StockMovements(ProductID,MovementType,Quantity,ReferenceType,Notes) VALUES(?,'IN',?,'OPENING','Opening inventory')", [r.insertId, b.StockQuantity]);
        await conn.commit();
        await logs('Created', 'Product', r.insertId);
        res.status(201).json({
            id: r.insertId
        })
    } catch (e) {
        await conn.rollback();
        throw e
    } finally {
        conn.release()
    }
}));
app.put('/api/products/:id', wrap(async (req, res) => {
    const b = req.body;
    if (!String(b.ProductName || '').trim() || !positive(b.CategoryID) || !positive(b.SupplierID) || !money(b.UnitPrice) || !money(b.CostPrice || 0)) return res.status(400).json({
        error: 'Check product details.'
    });
    const [r] = await pool.query('UPDATE Products SET ProductName=?,CategoryID=?,SupplierID=?,UnitPrice=?,CostPrice=?,SKU=?,ReorderLevel=?,IsActive=? WHERE ProductID=?', [b.ProductName, b.CategoryID, b.SupplierID, b.UnitPrice, b.CostPrice || 0, b.SKU || null, b.ReorderLevel || 10, b.IsActive === false ? 0 : 1, req.params.id]);
    if (!r.affectedRows) return res.status(404).json({
        error: 'Product not found'
    });
    await logs('Updated', 'Product', req.params.id);
    res.json({
        message: 'Updated'
    })
}));
app.delete('/api/products/:id', wrap(async (req, res) => {
    await pool.query('UPDATE Products SET IsActive=0 WHERE ProductID=?', [req.params.id]);
    await logs('Archived', 'Product', req.params.id);
    res.json({
        message: 'Product archived'
    })
}));
app.get('/api/inventory', wrap(async (req, res) => {
    const [r] = await pool.query('SELECT p.ProductID,p.ProductName,p.StockQuantity,p.UnitPrice,p.CostPrice,p.ReorderLevel,c.CategoryName,s.CompanyName Supplier FROM Products p JOIN Categories c USING(CategoryID) JOIN Suppliers s USING(SupplierID) WHERE p.IsActive=1 ORDER BY p.StockQuantity');
    res.json(r)
}));
app.post('/api/inventory/adjust', wrap(async (req, res) => {
    const {
        ProductID,
        Quantity,
        Notes
    } = req.body;
    if (!positive(ProductID) || !Number.isInteger(Number(Quantity)) || Number(Quantity) === 0) return res.status(400).json({
        error: 'Enter a valid stock adjustment.'
    });
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const [
            [p]
        ] = await conn.query('SELECT StockQuantity FROM Products WHERE ProductID=? FOR UPDATE', [ProductID]);
        if (!p) throw Error('Product not found');
        const n = p.StockQuantity + Number(Quantity);
        if (n < 0) throw Error('Stock cannot become negative');
        await conn.query('UPDATE Products SET StockQuantity=? WHERE ProductID=?', [n, ProductID]);
        await conn.query('INSERT INTO StockMovements(ProductID,MovementType,Quantity,ReferenceType,Notes) VALUES(?,?,?,?,?)', [ProductID, Quantity > 0 ? 'IN' : 'OUT', Math.abs(Quantity), 'MANUAL', Notes || 'Manual adjustment']);
        await conn.commit();
        await logs('Stock adjusted', 'Product', ProductID, Quantity + ' ' + (Notes || ''));
        res.json({
            StockQuantity: n
        })
    } catch (e) {
        await conn.rollback();
        res.status(400).json({
            error: e.message
        })
    } finally {
        conn.release()
    }
}));
app.get('/api/orders', wrap(async (req, res) => {
    const [rows] = await pool.query(`SELECT o.*,CONCAT(c.FirstName,' ',c.LastName) CustomerName,CONCAT(e.FirstName,' ',e.LastName) EmployeeName,s.CompanyName Shipper,COALESCE(SUM(d.Quantity*d.UnitPrice-d.DiscountAmount),0) Total,COUNT(d.OrderDetailID) LineCount FROM Orders o JOIN Customers c USING(CustomerID) JOIN Employees e USING(EmployeeID) JOIN Shippers s USING(ShipperID) LEFT JOIN OrderDetails d USING(OrderID) GROUP BY o.OrderID ORDER BY o.OrderID DESC`);
    res.json(rows)
}));
app.get('/api/orders/:id', wrap(async (req, res) => {
    const [
        [order]
    ] = await pool.query(`SELECT o.*,CONCAT(c.FirstName,' ',c.LastName) CustomerName,c.Phone,c.Email,c.City,CONCAT(e.FirstName,' ',e.LastName) EmployeeName,s.CompanyName Shipper FROM Orders o JOIN Customers c USING(CustomerID) JOIN Employees e USING(EmployeeID) JOIN Shippers s USING(ShipperID) WHERE o.OrderID=?`, [req.params.id]);
    if (!order) return res.status(404).json({
        error: 'Order not found'
    });
    const [items] = await pool.query('SELECT d.*,p.ProductName FROM OrderDetails d JOIN Products p USING(ProductID) WHERE OrderID=?', [req.params.id]);
    const [payments] = await pool.query('SELECT p.*,m.MethodName FROM Payments p JOIN PaymentMethods m USING(PaymentMethodID) WHERE OrderID=?', [req.params.id]);
    res.json({
        order,
        items,
        payments
    })
}));
app.post('/api/orders', wrap(async (req, res) => {
    const b = req.body;
    if (!positive(b.CustomerID) || !positive(b.EmployeeID) || !positive(b.ShipperID) || !Array.isArray(b.items) || !b.items.length) return res.status(400).json({
        error: 'Select customer, employee, shipper and order items.'
    });
    const conn = await pool.getConnection();
    let id;
    try {
        await conn.beginTransaction();
        const [o] = await conn.query("INSERT INTO Orders(CustomerID,EmployeeID,ShipperID,OrderDate,RequiredDate,OrderStatus,DiscountAmount,TaxAmount,Notes) VALUES(?,?,?,CURDATE(),?,'Delivered',?,?,?)", [b.CustomerID, b.EmployeeID, b.ShipperID, b.RequiredDate || null, b.DiscountAmount || 0, b.TaxAmount || 0, b.Notes || null]);
        id = o.insertId;
        const merged = {};
        for (const it of b.items) {
            const pid = Number(it.ProductID),
                qty = Number(it.Quantity);
            if (!positive(pid) || !Number.isInteger(qty) || qty < 1) throw Error('Invalid item quantity');
            merged[pid] = (merged[pid] || 0) + qty
        }
        for (const [pid, q] of Object.entries(merged)) {
            const [
                [p]
            ] = await conn.query('SELECT UnitPrice,CostPrice,StockQuantity FROM Products WHERE ProductID=? AND IsActive=1 FOR UPDATE', [pid]);
            if (!p || p.StockQuantity < q) throw Error('Insufficient stock for product ' + pid);
            await conn.query('INSERT INTO OrderDetails(OrderID,ProductID,Quantity,UnitPrice,CostPrice) VALUES(?,?,?,?,?)', [id, pid, q, p.UnitPrice, p.CostPrice]);
            await conn.query('UPDATE Products SET StockQuantity=StockQuantity-? WHERE ProductID=?', [q, pid]);
            await conn.query("INSERT INTO StockMovements(ProductID,MovementType,Quantity,ReferenceType,ReferenceID,Notes) VALUES(?,'OUT',?,'ORDER',?,'Sale')", [pid, q, id])
        }
        await conn.query("INSERT INTO OrderStatusHistory(OrderID,PreviousStatus,NewStatus,ChangedBy,Notes) VALUES(?,NULL,'Delivered',?,'Order created')", [id, b.EmployeeID]);
        await conn.commit();
        await logs('Created', 'Order', id);
        res.status(201).json({
            OrderID: id
        })
    } catch (e) {
        await conn.rollback();
        res.status(400).json({
            error: e.message
        })
    } finally {
        conn.release()
    }
}));
app.patch('/api/orders/:id/status', wrap(async (req, res) => {
    const status = req.body.status,
        allowed = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) return res.status(400).json({
        error: 'Invalid status'
    });
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const [
            [o]
        ] = await conn.query('SELECT OrderStatus,EmployeeID FROM Orders WHERE OrderID=? FOR UPDATE', [req.params.id]);
        if (!o) throw Error('Order not found');
        if (o.OrderStatus === 'Cancelled' && status !== 'Cancelled') throw Error('Cancelled orders cannot be reopened');
        if (status === 'Cancelled' && o.OrderStatus !== 'Cancelled') {
            const [items] = await conn.query('SELECT ProductID,Quantity FROM OrderDetails WHERE OrderID=?', [req.params.id]);
            for (const i of items) {
                await conn.query('UPDATE Products SET StockQuantity=StockQuantity+? WHERE ProductID=?', [i.Quantity, i.ProductID]);
                await conn.query("INSERT INTO StockMovements(ProductID,MovementType,Quantity,ReferenceType,ReferenceID,Notes) VALUES(?,'IN',?,'ORDER',?,'Cancelled order')", [i.ProductID, i.Quantity, req.params.id])
            }
        }
        await conn.query('UPDATE Orders SET OrderStatus=?,ShippedDate=IF(? IN (\'Shipped\',\'Delivered\'),COALESCE(ShippedDate,CURDATE()),ShippedDate) WHERE OrderID=?', [status, status, req.params.id]);
        await conn.query('INSERT INTO OrderStatusHistory(OrderID,PreviousStatus,NewStatus,ChangedBy,Notes) VALUES(?,?,?,?,?)', [req.params.id, o.OrderStatus, status, o.EmployeeID, 'Status changed']);
        await conn.commit();
        await logs('Status changed', 'Order', req.params.id, status);
        res.json({
            message: 'Status updated'
        })
    } catch (e) {
        await conn.rollback();
        res.status(400).json({
            error: e.message
        })
    } finally {
        conn.release()
    }
}));
app.get('/api/payments', wrap(async (req, res) => {
    const [rows] = await pool.query('SELECT p.*,m.MethodName FROM Payments p JOIN PaymentMethods m USING(PaymentMethodID) ORDER BY PaymentDate DESC');
    res.json(rows)
}));
app.post('/api/payments', wrap(async (req, res) => {
    const b = req.body;
    if (!positive(b.OrderID) || !positive(b.PaymentMethodID) || !money(b.Amount) || Number(b.Amount) <= 0) return res.status(400).json({
        error: 'Valid order, payment method and amount required.'
    });
    const [r] = await pool.query('INSERT INTO Payments(OrderID,PaymentMethodID,Amount,PaymentStatus,TransactionReference,Notes) VALUES(?,?,?,?,?,?)', [b.OrderID, b.PaymentMethodID, b.Amount, b.PaymentStatus || 'Paid', b.TransactionReference || null, b.Notes || null]);
    await logs('Payment recorded', 'Payment', r.insertId);
    res.status(201).json({
        id: r.insertId
    })
}));
app.get('/api/purchases', wrap(async (req, res) => {
    const [rows] = await pool.query(`SELECT po.*,s.CompanyName Supplier,CONCAT(e.FirstName,' ',e.LastName) EmployeeName FROM PurchaseOrders po JOIN Suppliers s USING(SupplierID) JOIN Employees e USING(EmployeeID) ORDER BY PurchaseOrderID DESC`);
    res.json(rows)
}));
app.post('/api/purchases', wrap(async (req, res) => {
    const b = req.body;
    if (!positive(b.SupplierID) || !positive(b.EmployeeID) || !Array.isArray(b.items) || !b.items.length) return res.status(400).json({
        error: 'Supplier, employee and items required'
    });
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const [p] = await conn.query('INSERT INTO PurchaseOrders(SupplierID,EmployeeID,PurchaseDate,ExpectedDate,PurchaseStatus,Notes) VALUES(?,?,CURDATE(),?,\'Ordered\',?)', [b.SupplierID, b.EmployeeID, b.ExpectedDate || null, b.Notes || null]);
        for (const x of b.items) {
            if (!positive(x.ProductID) || !positive(x.QuantityOrdered) || !money(x.UnitCost)) throw Error('Invalid purchase line');
            await conn.query('INSERT INTO PurchaseOrderDetails(PurchaseOrderID,ProductID,QuantityOrdered,UnitCost) VALUES(?,?,?,?)', [p.insertId, x.ProductID, x.QuantityOrdered, x.UnitCost])
        }
        await conn.commit();
        await logs('Created', 'PurchaseOrder', p.insertId);
        res.status(201).json({
            id: p.insertId
        })
    } catch (e) {
        await conn.rollback();
        res.status(400).json({
            error: e.message
        })
    } finally {
        conn.release()
    }
}));
app.post('/api/purchases/:id/receive', wrap(async (req, res) => {
    const b = req.body || {},
        items = Array.isArray(b.items) ? b.items : [];
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const [
            [po]
        ] = await conn.query('SELECT PurchaseOrderID,PurchaseStatus FROM PurchaseOrders WHERE PurchaseOrderID=? FOR UPDATE', [req.params.id]);
        if (!po || po.PurchaseStatus === 'Cancelled') throw Error('Purchase order unavailable');
        for (const x of items) {
            const qty = Number(x.QuantityReceived);
            if (!positive(x.PurchaseOrderDetailID) || !Number.isInteger(qty) || qty < 1) throw Error('Invalid received quantity');
            const [
                [line]
            ] = await conn.query('SELECT ProductID,QuantityOrdered,QuantityReceived FROM PurchaseOrderDetails WHERE PurchaseOrderDetailID=? AND PurchaseOrderID=? FOR UPDATE', [x.PurchaseOrderDetailID, req.params.id]);
            if (!line || line.QuantityReceived + qty > line.QuantityOrdered) throw Error('Received quantity exceeds ordered quantity');
            await conn.query('UPDATE PurchaseOrderDetails SET QuantityReceived=QuantityReceived+? WHERE PurchaseOrderDetailID=?', [qty, x.PurchaseOrderDetailID]);
            await conn.query('UPDATE Products SET StockQuantity=StockQuantity+?,CostPrice=(SELECT UnitCost FROM PurchaseOrderDetails WHERE PurchaseOrderDetailID=?) WHERE ProductID=?', [qty, x.PurchaseOrderDetailID, line.ProductID]);
            await conn.query("INSERT INTO StockMovements(ProductID,MovementType,Quantity,ReferenceType,ReferenceID,Notes) VALUES(?,'IN',?,'PURCHASE',?,'Purchase received')", [line.ProductID, qty, req.params.id])
        }
        const [
            [stats]
        ] = await conn.query('SELECT SUM(QuantityOrdered) orderedQty,SUM(QuantityReceived) receivedQty FROM PurchaseOrderDetails WHERE PurchaseOrderID=?', [req.params.id]);
        await conn.query('UPDATE PurchaseOrders SET PurchaseStatus=?,ReceivedDate=IF(?=0,CURDATE(),ReceivedDate) WHERE PurchaseOrderID=?', [stats.orderedQty === stats.receivedQty ? 'Received' : 'Partial', stats.orderedQty - stats.receivedQty, req.params.id]);
        await conn.commit();
        await logs('Received', 'PurchaseOrder', req.params.id);
        res.json({
            message: 'Stock received'
        })
    } catch (e) {
        await conn.rollback();
        res.status(400).json({
            error: e.message
        })
    } finally {
        conn.release()
    }
}));
app.get('/api/purchase-details/:id', wrap(async (req, res) => {
    const [rows] = await pool.query('SELECT d.*,p.ProductName FROM PurchaseOrderDetails d JOIN Products p USING(ProductID) WHERE PurchaseOrderID=?', [req.params.id]);
    res.json(rows)
}));
app.get('/api/expenses', wrap(async (req, res) => {
    const [rows] = await pool.query('SELECT x.*,c.CategoryName,e.FirstName,e.LastName FROM Expenses x JOIN ExpenseCategories c USING(ExpenseCategoryID) JOIN Employees e USING(EmployeeID) ORDER BY ExpenseDate DESC');
    res.json(rows)
}));
app.post('/api/expenses', wrap(async (req, res) => {
    const b = req.body;
    if (!positive(b.ExpenseCategoryID) || !positive(b.EmployeeID) || !money(b.Amount) || Number(b.Amount) <= 0 || !b.ExpenseDate) return res.status(400).json({
        error: 'Valid expense details required'
    });
    const [r] = await pool.query('INSERT INTO Expenses(ExpenseCategoryID,EmployeeID,ExpenseDate,Amount,PaymentStatus,VendorName,ReferenceNumber,Description) VALUES(?,?,?,?,?,?,?,?)', [b.ExpenseCategoryID, b.EmployeeID, b.ExpenseDate, b.Amount, b.PaymentStatus || 'Paid', b.VendorName || null, b.ReferenceNumber || null, b.Description || null]);
    await logs('Created', 'Expense', r.insertId);
    res.status(201).json({
        id: r.insertId
    })
}));
app.get('/api/returns', wrap(async (req, res) => {
    const [rows] = await pool.query(`SELECT r.*,CONCAT(c.FirstName,' ',c.LastName) CustomerName FROM SalesReturns r JOIN Customers c USING(CustomerID) ORDER BY ReturnID DESC`);
    res.json(rows)
}));
app.post('/api/returns', wrap(async (req, res) => {
    const b = req.body;
    if (!positive(b.OrderID) || !positive(b.CustomerID) || !positive(b.EmployeeID) || !Array.isArray(b.items) || !b.items.length) return res.status(400).json({
        error: 'Return details required'
    });
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const [r] = await conn.query('INSERT INTO SalesReturns(OrderID,CustomerID,EmployeeID,ReturnDate,ReturnReason,ReturnStatus,Resolution) VALUES(?,?,?,CURDATE(),?,\'Approved\',?)', [b.OrderID, b.CustomerID, b.EmployeeID, b.ReturnReason || null, b.Resolution || 'Refund']);
        let total = 0;
        for (const x of b.items) {
            const qty = Number(x.Quantity);
            if (!positive(x.OrderDetailID) || !positive(qty)) throw Error('Invalid return line');
            const [
                [od]
            ] = await conn.query('SELECT ProductID,Quantity,UnitPrice FROM OrderDetails WHERE OrderDetailID=? AND OrderID=?', [x.OrderDetailID, b.OrderID]);
            if (!od) throw Error('Order line not found');
            const [
                [returned]
            ] = await conn.query('SELECT COALESCE(SUM(Quantity),0) alreadyReturned FROM ReturnDetails WHERE OrderDetailID=?', [x.OrderDetailID]);
            if (Number(returned.alreadyReturned) + qty > od.Quantity) throw Error('Return quantity exceeds sold quantity less previous returns');
            const amount = qty * od.UnitPrice;
            total += amount;
            await conn.query('INSERT INTO ReturnDetails(ReturnID,OrderDetailID,ProductID,Quantity,RefundAmount) VALUES(?,?,?,?,?)', [r.insertId, x.OrderDetailID, od.ProductID, qty, amount]);
            await conn.query('UPDATE Products SET StockQuantity=StockQuantity+? WHERE ProductID=?', [qty, od.ProductID]);
            await conn.query("INSERT INTO StockMovements(ProductID,MovementType,Quantity,ReferenceType,ReferenceID,Notes) VALUES(?,'IN',?,'RETURN',?,'Return restocked')", [od.ProductID, qty, r.insertId])
        }
        await conn.query('UPDATE SalesReturns SET RefundAmount=? WHERE ReturnID=?', [total, r.insertId]);
        await conn.commit();
        await logs('Created', 'Return', r.insertId);
        res.status(201).json({
            id: r.insertId,
            refund: total
        })
    } catch (e) {
        await conn.rollback();
        res.status(400).json({
            error: e.message
        })
    } finally {
        conn.release()
    }
}));
app.get('/api/targets', wrap(async (req, res) => {
    const [r] = await pool.query(`SELECT t.*,CONCAT(e.FirstName,' ',e.LastName) EmployeeName FROM SalesTargets t JOIN Employees e USING(EmployeeID) ORDER BY TargetMonth DESC`);
    res.json(r)
}));
app.post('/api/targets', wrap(async (req, res) => {
    const b = req.body;
    if (!positive(b.EmployeeID) || !b.TargetMonth || !money(b.TargetAmount)) return res.status(400).json({
        error: 'Valid target required'
    });
    const [r] = await pool.query('INSERT INTO SalesTargets(EmployeeID,TargetMonth,TargetAmount,AchievedAmount) VALUES(?,?,?,0) ON DUPLICATE KEY UPDATE TargetAmount=VALUES(TargetAmount)', [b.EmployeeID, b.TargetMonth, b.TargetAmount]);
    res.status(201).json({
        message: 'Target saved'
    })
}));
app.get('/api/interactions', wrap(async (req, res) => {
    const [r] = await pool.query(`SELECT i.*,CONCAT(c.FirstName,' ',c.LastName) CustomerName,CONCAT(e.FirstName,' ',e.LastName) EmployeeName FROM CustomerInteractions i JOIN Customers c USING(CustomerID) JOIN Employees e USING(EmployeeID) ORDER BY InteractionDate DESC`);
    res.json(r)
}));
app.post('/api/interactions', wrap(async (req, res) => {
    const b = req.body;
    if (!positive(b.CustomerID) || !positive(b.EmployeeID) || !b.InteractionDate || !b.InteractionType) return res.status(400).json({
        error: 'Interaction details required'
    });
    const [r] = await pool.query('INSERT INTO CustomerInteractions(CustomerID,EmployeeID,InteractionType,InteractionDate,Subject,Description,FollowUpDate,InteractionStatus) VALUES(?,?,?,?,?,?,?,?)', [b.CustomerID, b.EmployeeID, b.InteractionType, b.InteractionDate, b.Subject || null, b.Description || null, b.FollowUpDate || null, b.InteractionStatus || 'Open']);
    res.status(201).json({
        id: r.insertId
    })
}));
app.get('/api/dashboard', wrap(async (req, res) => {
    const from = req.query.from || '2000-01-01',
        to = req.query.to || '2099-12-31';
    const [
        [totals]
    ] = await pool.query(`SELECT (SELECT COUNT(*) FROM Products WHERE IsActive=1) products,(SELECT COUNT(*) FROM Customers) customers,(SELECT COUNT(*) FROM Orders) orders,(SELECT COALESCE(SUM(d.Quantity*d.UnitPrice-d.DiscountAmount),0) FROM Orders o JOIN OrderDetails d USING(OrderID) WHERE o.OrderStatus<>'Cancelled' AND o.OrderDate BETWEEN ? AND ?) revenue,(SELECT COUNT(*) FROM Orders WHERE OrderStatus IN ('Pending','Processing')) pending,(SELECT COALESCE(SUM(StockQuantity*CostPrice),0) FROM Products WHERE IsActive=1) stockValue`, [from, to]);
    const [
        [today]
    ] = await pool.query("SELECT COALESCE(SUM(d.Quantity*d.UnitPrice-d.DiscountAmount),0) revenue,COUNT(DISTINCT o.OrderID) orders FROM Orders o JOIN OrderDetails d USING(OrderID) WHERE o.OrderDate=CURDATE() AND o.OrderStatus<>'Cancelled'");
    const [
        [profit]
    ] = await pool.query('SELECT COALESCE(SUM(d.Quantity*(d.UnitPrice-d.CostPrice)-d.DiscountAmount),0) grossProfit FROM Orders o JOIN OrderDetails d USING(OrderID) WHERE o.OrderStatus<>\'Cancelled\' AND o.OrderDate BETWEEN ? AND ?', [from, to]);
    const [
        [expense]
    ] = await pool.query('SELECT COALESCE(SUM(Amount),0) expenses FROM Expenses WHERE ExpenseDate BETWEEN ? AND ? AND PaymentStatus=\'Paid\'', [from, to]);
    const [monthly] = await pool.query("SELECT DATE_FORMAT(OrderDate,'%Y-%m') month,SUM(d.Quantity*d.UnitPrice-d.DiscountAmount) revenue FROM Orders o JOIN OrderDetails d USING(OrderID) WHERE o.OrderStatus<>'Cancelled' AND OrderDate BETWEEN ? AND ? GROUP BY month ORDER BY month", [from, to]);
    const [categories] = await pool.query('SELECT c.CategoryName name,SUM(d.Quantity*d.UnitPrice-d.DiscountAmount) value FROM OrderDetails d JOIN Orders o USING(OrderID) JOIN Products p USING(ProductID) JOIN Categories c USING(CategoryID) WHERE o.OrderStatus<>\'Cancelled\' AND o.OrderDate BETWEEN ? AND ? GROUP BY c.CategoryID', [from, to]);
    const [topProducts] = await pool.query('SELECT p.ProductName name,SUM(d.Quantity) units FROM OrderDetails d JOIN Orders o USING(OrderID) JOIN Products p USING(ProductID) WHERE o.OrderStatus<>\'Cancelled\' AND o.OrderDate BETWEEN ? AND ? GROUP BY p.ProductID ORDER BY units DESC LIMIT 6', [from, to]);
    const [recentOrders] = await pool.query("SELECT o.OrderID,o.OrderDate,o.OrderStatus,CONCAT(c.FirstName,' ',c.LastName) CustomerName,SUM(d.Quantity*d.UnitPrice-d.DiscountAmount) Total FROM Orders o JOIN Customers c USING(CustomerID) JOIN OrderDetails d USING(OrderID) GROUP BY o.OrderID ORDER BY o.OrderID DESC LIMIT 8");
    const [lowStock] = await pool.query('SELECT ProductID,ProductName,StockQuantity,UnitPrice,ReorderLevel FROM Products WHERE IsActive=1 AND StockQuantity<=ReorderLevel ORDER BY StockQuantity LIMIT 12');
    res.json({
        totals,
        today,
        profit: profit.grossProfit - expense.expenses,
        monthly,
        categories,
        topProducts,
        recentOrders,
        lowStock
    })
}));
app.get('/api/reports', wrap(async (req, res) => {
    const from = req.query.from || '2000-01-01',
        to = req.query.to || '2099-12-31';
    const [rows] = await pool.query(`SELECT o.OrderID,o.OrderDate,o.OrderStatus,CONCAT(c.FirstName,' ',c.LastName) CustomerName,p.ProductName,d.Quantity,d.UnitPrice,d.CostPrice,d.DiscountAmount,(d.Quantity*d.UnitPrice-d.DiscountAmount) LineTotal,(d.Quantity*(d.UnitPrice-d.CostPrice)-d.DiscountAmount) Profit FROM Orders o JOIN Customers c USING(CustomerID) JOIN OrderDetails d USING(OrderID) JOIN Products p USING(ProductID) WHERE o.OrderDate BETWEEN ? AND ? AND o.OrderStatus<>'Cancelled' ORDER BY o.OrderDate DESC`, [from, to]);
    res.json(rows)
}));
app.get('/api/activity', wrap(async (req, res) => {
    const [r] = await pool.query('SELECT * FROM ActivityLogs WHERE CreatedAt>=DATE_SUB(NOW(),INTERVAL 30 DAY) ORDER BY CreatedAt DESC LIMIT 500');
    res.json(r)
}));
app.get('/api/history', wrap(async (req, res) => {
    const [a] = await pool.query(
    'SELECT * FROM ActivityLogs ORDER BY CreatedAt DESC'
);

const [h] = await pool.query(
    'SELECT * FROM OrderStatusHistory ORDER BY ChangeDate DESC'
);
    res.json({
        activity: a,
        status: h
    })
}));
app.delete('/api/history', wrap(async (req, res) => {
    const {
        from,
        to,
        kind
    } = req.body;
    if (!from || !to || !['activity', 'status', 'both'].includes(kind)) return res.status(400).json({
        error: 'Select date range and history type'
    });
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        let a = 0,
            h = 0;
        if (kind === 'activity' || kind === 'both') {
            const [r] = await conn.query('DELETE FROM ActivityLogs WHERE CreatedAt BETWEEN ? AND DATE_ADD(?,INTERVAL 1 DAY)', [from, to]);
            a = r.affectedRows
        }
        if (kind === 'status' || kind === 'both') {
            const [r] = await conn.query('DELETE FROM OrderStatusHistory WHERE ChangeDate BETWEEN ? AND DATE_ADD(?,INTERVAL 1 DAY)', [from, to]);
            h = r.affectedRows
        }
        await conn.commit();
        res.json({
            activityDeleted: a,
            statusDeleted: h
        })
    } catch (e) {
        await conn.rollback();
        throw e
    } finally {
        conn.release()
    }
}));


// Delete individually selected history records
app.delete('/api/history/selected', wrap(async (req, res) => {
    const { activityIds = [], statusIds = [] } = req.body || {};

    const validIds = ids =>
        Array.isArray(ids) &&
        ids.every(id =>
            Number.isSafeInteger(Number(id)) &&
            Number(id) > 0
        );

    if (!validIds(activityIds) || !validIds(statusIds)) {
        return res.status(400).json({
            error: 'Invalid history selection.'
        });
    }

    if (activityIds.length + statusIds.length === 0) {
        return res.status(400).json({
            error: 'Please select at least one history record.'
        });
    }

    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        let activityDeleted = 0;
        let statusDeleted = 0;

        if (activityIds.length > 0) {
            const placeholders = activityIds.map(() => '?').join(',');

            const [result] = await conn.query(
                `DELETE FROM ActivityLogs
                 WHERE ActivityID IN (${placeholders})`,
                activityIds
            );

            activityDeleted = result.affectedRows;
        }

        if (statusIds.length > 0) {
            const placeholders = statusIds.map(() => '?').join(',');

            const [result] = await conn.query(
                `DELETE FROM OrderStatusHistory
                 WHERE HistoryID IN (${placeholders})`,
                statusIds
            );

            statusDeleted = result.affectedRows;
        }

        await conn.commit();

        res.json({
            message: 'Selected history deleted successfully.',
            activityDeleted,
            statusDeleted
        });

    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }
}));

// Ye upr wla function gpt sy lia he problems remove krni hein abi

const invoiceDir = path.join(__dirname, 'invoices');
app.get('/api/orders/:id/invoice', wrap(async (req, res) => {
    const id = req.params.id;
    const [
        [o]
    ] = await pool.query(`SELECT o.*,CONCAT(c.FirstName,' ',c.LastName) CustomerName,c.Phone,c.Email,c.City,CONCAT(e.FirstName,' ',e.LastName) EmployeeName FROM Orders o JOIN Customers c USING(CustomerID) JOIN Employees e USING(EmployeeID) WHERE OrderID=?`, [id]);
    if (!o) return res.status(404).json({
        error: 'Order not found'
    });
    const [items] = await pool.query('SELECT p.ProductName,d.Quantity,d.UnitPrice,d.DiscountAmount FROM OrderDetails d JOIN Products p USING(ProductID) WHERE OrderID=?', [id]);
    const [payments] = await pool.query('SELECT p.Amount,p.PaymentStatus,m.MethodName FROM Payments p JOIN PaymentMethods m USING(PaymentMethodID) WHERE OrderID=?', [id]);
    const subtotal = items.reduce((s, x) => s + Number(x.Quantity) * Number(x.UnitPrice) - Number(x.DiscountAmount), 0);
    const grandTotal = subtotal - Number(o.DiscountAmount || 0) + Number(o.TaxAmount || 0);
    const paid = payments.reduce((s, x) => s + (x.PaymentStatus === 'Paid' ? Number(x.Amount) : 0), 0);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="invoice-${id}.pdf"`);
    const doc = new PDFDocument({
        margin: 48,
        size: 'A4'
    });
    doc.pipe(res);
    doc.fontSize(22).fillColor('#f47b38').text(process.env.BUSINESS_NAME || 'Sales Insights & Business Analytics');
    doc.moveDown(.5);
    doc.fillColor('#111827').fontSize(18).text('INVOICE');
    doc.fontSize(10).text(`Invoice / Order #: ${id}`).text(`Date: ${o.OrderDate}`).text(`Status: ${o.OrderStatus}`).moveDown();
    doc.fontSize(12).text('Bill To', {
        underline: true
    });
    doc.fontSize(10).text(o.CustomerName).text(o.Phone || '').text(o.Email || '').text(o.City || '').moveDown();
    doc.fontSize(10).text('Product', 48, 260).text('Qty', 340, 260).text('Unit price', 400, 260).text('Total', 500, 260);
    doc.moveTo(48, 276).lineTo(550, 276).stroke();
    let y = 286;
    for (const x of items) {
        const line = Number(x.Quantity) * Number(x.UnitPrice) - Number(x.DiscountAmount);
        doc.text(x.ProductName, 48, y, {
            width: 280
        }).text(String(x.Quantity), 340, y).text(Number(x.UnitPrice).toFixed(2), 400, y).text(line.toFixed(2), 500, y);
        y += 22
    }
    doc.moveTo(48, y + 5).lineTo(550, y + 5).stroke();
    doc.fontSize(10).text(`Subtotal: Rs. ${subtotal.toFixed(2)}`, 370, y + 18, {
        align: 'right'
    });
    doc.text(`Discount: Rs. ${Number(o.DiscountAmount || 0).toFixed(2)} | Tax: Rs. ${Number(o.TaxAmount || 0).toFixed(2)}`, 370, y + 34, {
        align: 'right'
    });
    doc.fontSize(12).text(`Grand total: Rs. ${grandTotal.toFixed(2)}`, 370, y + 50, {
        align: 'right'
    });
    // doc.fontSize(10).text(`Paid: Rs. ${paid.toFixed(2)} | Balance: Rs. ${(grandTotal - paid).toFixed(2)}`, 370, y + 72, {
    doc.fontSize(10).text(`Balance: Rs. ${(grandTotal - paid).toFixed(2)}`, 370, y + 72, {
    align: 'right'
    });
    doc.moveDown(4).text('Thank you for your business!', {
        align: 'center'
    });
    doc.end()
}));
// Cleanup is safe: only audit and status-history records, never financial/business records.
async function pruneHistory() {
    try {
        await pool.query('DELETE FROM ActivityLogs WHERE CreatedAt<NOW()-INTERVAL 30 DAY');
        await pool.query('DELETE FROM OrderStatusHistory WHERE ChangeDate<NOW()-INTERVAL 30 DAY')
    } catch (e) {
        console.error('history cleanup', e.message)
    }
}
app.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) return next(err);
    res.status(500).json({
        error: process.env.NODE_ENV === 'production' ? 'Server error' : err.message || 'Unexpected error'
    })
});
const PORT = Number(process.env.PORT) || 3000;
// app.listen(PORT, async () => {
//     console.log(`Sales Insights running at http://localhost:${PORT}`);
//     await pruneHistory();
//     setInterval(pruneHistory, 24 * 60 * 60 * 1000)
// });

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
    try {
        // Verify Railway MySQL connection before starting.
        await pool.query('SELECT 1');

        console.log('MySQL Database Connected Successfully!');

        app.listen(PORT, async () => {
            console.log(`Sales Insights running on port ${PORT}`);

            await pruneHistory();

            setInterval(pruneHistory, 24 * 60 * 60 * 1000);
        });

    } catch (error) {
        console.error('DATABASE CONNECTION FAILED:', error.message);
        process.exit(1);
    }
}

startServer();
