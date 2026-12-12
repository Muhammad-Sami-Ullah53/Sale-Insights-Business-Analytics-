const $ = s => document.querySelector(s),
    $$ = s => [...document.querySelectorAll(s)],
    money = n => 'Rs. ' + Number(n || 0).toLocaleString('en-PK', {
        maximumFractionDigits: 2
    }),
    esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    } [c]));
let lookups = {},
    page = 'dashboard',
    rows = [],
    chartSales, chartCats, reportRows = [];
const configs = {
    products: {
        title: 'Products',
        endpoint: 'products',
        cols: ['ProductID', 'ProductName', 'CategoryName', 'Supplier', 'UnitPrice', 'CostPrice', 'StockQuantity', 'ReorderLevel'],
        fields: [
            ['ProductName', 'Product name'],
            ['CategoryID', 'Category', 'categories'],
            ['SupplierID', 'Supplier', 'suppliers'],
            ['UnitPrice', 'Selling price', 'number'],
            ['CostPrice', 'Cost price', 'number'],
            ['StockQuantity', 'Opening stock', 'number'],
            ['SKU', 'SKU'],
            ['ReorderLevel', 'Reorder level', 'number']
        ]
    },
    customers: {
        title: 'Customers',
        endpoint: 'customers',
        cols: ['CustomerID', 'FirstName', 'LastName', 'Phone', 'Email', 'City', 'RegistrationDate'],
        fields: [
            ['FirstName', 'First name'],
            ['LastName', 'Last name'],
            ['Gender', 'Gender'],
            ['Phone', 'Phone'],
            ['Email', 'Email', 'email'],
            ['City', 'City'],
            ['RegistrationDate', 'Registered', 'date']
        ]
    },
    employees: {
        title: 'Employees',
        endpoint: 'employees',
        cols: ['EmployeeID', 'FirstName', 'LastName', 'JobTitle', 'Phone', 'Email', 'Salary'],
        fields: [
            ['FirstName', 'First name'],
            ['LastName', 'Last name'],
            ['Email', 'Email', 'email'],
            ['Phone', 'Phone'],
            ['JobTitle', 'Job title'],
            ['HireDate', 'Hire date', 'date'],
            ['Salary', 'Salary', 'number']
        ]
    },
    suppliers: {
        title: 'Suppliers',
        endpoint: 'suppliers',
        cols: ['SupplierID', 'CompanyName', 'ContactPerson', 'Phone', 'Email', 'City'],
        fields: [
            ['CompanyName', 'Company'],
            ['ContactPerson', 'Contact'],
            ['Phone', 'Phone'],
            ['Email', 'Email', 'email'],
            ['City', 'City'],
            ['Address', 'Address']
        ]
    },
    categories: {
        title: 'Categories',
        endpoint: 'categories',
        cols: ['CategoryID', 'CategoryName', 'Description'],
        fields: [
            ['CategoryName', 'Name'],
            ['Description', 'Description']
        ]
    },
    shippers: {
        title: 'Shippers',
        endpoint: 'shippers',
        cols: ['ShipperID', 'CompanyName', 'Phone', 'Email'],
        fields: [
            ['CompanyName', 'Company'],
            ['Phone', 'Phone'],
            ['Email', 'Email', 'email']
        ]
    },
    orders: {
        title: 'Orders',
        endpoint: 'orders',
        cols: ['OrderID', 'CustomerName', 'EmployeeName', 'OrderDate', 'LineCount', 'Total', 'OrderStatus'],
        fields: []
    },
    inventory: {
        title: 'Inventory',
        endpoint: 'inventory',
        cols: ['ProductID', 'ProductName', 'CategoryName', 'Supplier', 'StockQuantity', 'ReorderLevel', 'UnitPrice'],
        fields: []
    },
    payments: {
        title: 'Payments',
        endpoint: 'payments',
        cols: ['PaymentID', 'OrderID', 'MethodName', 'Amount', 'PaymentDate', 'PaymentStatus'],
        fields: []
    },
    purchases: {
        title: 'Purchases',
        endpoint: 'purchases',
        cols: ['PurchaseOrderID', 'Supplier', 'EmployeeName', 'PurchaseDate', 'ExpectedDate', 'PurchaseStatus'],
        fields: []
    },
    expenses: {
        title: 'Expenses',
        endpoint: 'expenses',
        cols: ['ExpenseID', 'CategoryName', 'ExpenseDate', 'Amount', 'PaymentStatus', 'VendorName', 'Description'],
        fields: []
    },
    returns: {
        title: 'Returns',
        endpoint: 'returns',
        cols: ['ReturnID', 'OrderID', 'CustomerName', 'ReturnDate', 'ReturnStatus', 'Resolution', 'RefundAmount'],
        fields: []
    },
    targets: {
        title: 'Sales targets',
        endpoint: 'targets',
        cols: ['SalesTargetID', 'EmployeeName', 'TargetMonth', 'TargetAmount', 'AchievedAmount'],
        fields: []
    },
    interactions: {
        title: 'Customer interactions',
        endpoint: 'interactions',
        cols: ['InteractionID', 'CustomerName', 'EmployeeName', 'InteractionType', 'InteractionDate', 'Subject', 'FollowUpDate', 'InteractionStatus'],
        fields: []
    }
};
async function api(url, opt = {}) {
    const r = await fetch(url, {
        ...opt,
        headers: {
            'Content-Type': 'application/json',
            ...(opt.headers || {})
        }
    });
    let d = {};
    try {
        d = await r.json()
    } catch {}
    if (!r.ok) throw Error(d.error || 'Request failed');
    return d
}

function toast(m) {
    const t = $('#toast');
    t.textContent = m;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500)
}

function alert(m) {
    $('#alert').textContent = m;
    $('#alert').classList.add('show');
    setTimeout(() => $('#alert').classList.remove('show'), 5000)
}
async function checkLogin() {
    const d = await api('/api/auth/me');
    if (d.authenticated) {
        $('#login').classList.add('hidden');
        $('#app').classList.remove('hidden');
        $('#worldDock')?.classList.remove('hidden');
        $('#adminName').textContent = d.admin.name;
        await initApp();
        startLiveBusinessEvents();
    } else {
        $('#login').classList.remove('hidden');
        $('#app').classList.add('hidden');
    }
}
$('#loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    $('#loginError').textContent = '';
    const submit = e.target.querySelector('button[type="submit"],button:not([type])');
    if (submit) submit.disabled = true;
    try {
        await api('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify(Object.fromEntries(new FormData(e.target)))
        });
        await checkLogin();
    } catch (err) {
        $('#loginError').textContent = err.message;
    } finally {
        if (submit) submit.disabled = false;
    }
});
$('#logout').onclick = async () => {
    if (window.liveBusinessStream) window.liveBusinessStream.close();
    await api('/api/auth/logout', {
        method: 'POST'
    });
    location.reload()
};
async function initApp() {
    await loadLookups();
    const now = new Date(),
        iso = d => d.toISOString().slice(0, 10);
    $('#dashFrom').value = '2000-01-01';
    $('#dashTo').value = iso(now);
    $('#reportFrom').value = '2000-01-01';
    $('#reportTo').value = iso(now);
    $('#historyFrom').value = iso(new Date(now.getTime() - 30 * 86400000));
    $('#historyTo').value = iso(now);
    await dashboard()
}
async function loadLookups() {
    lookups = await api('/api/lookups')
}

function dateParams(prefix) {
    return `?from=${encodeURIComponent($('#'+prefix+'From').value)}&to=${encodeURIComponent($('#'+prefix+'To').value)}`
}
async function dashboard() {
    try {
        const d = await api('/api/dashboard' + dateParams('dash'));
        $('#revenue').textContent = money(d.totals.revenue);
        $('#ordersCount').textContent = d.totals.orders;
        $('#customersCount').textContent = d.totals.customers;
        $('#productsCount').textContent = d.totals.products;
        $('#profit').textContent = money(d.profit);
        $('#pending').textContent = d.totals.pending;
        if (chartSales) chartSales.destroy();
        chartSales = new Chart($('#salesChart'), {
            type: 'line',
            data: {
                labels: d.monthly.map(x => x.month),
                datasets: [{
                    label: 'Revenue',
                    data: d.monthly.map(x => x.revenue),
                    borderColor: '#ff812d',
                    backgroundColor: 'rgba(255,129,45,.12)',
                    fill: true,
                    tension: .35
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
        if (chartCats) chartCats.destroy();
        chartCats = new Chart($('#categoryChart'), {
            type: 'doughnut',
            data: {
                labels: d.categories.map(x => x.name),
                datasets: [{
                    data: d.categories.map(x => x.value)
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
        $('#recentOrders').innerHTML = d.recentOrders.map(o => `<tr><td>#${o.OrderID}</td><td>${esc(o.CustomerName)}</td><td>${o.OrderDate}</td><td>${esc(o.OrderStatus)}</td><td>${money(o.Total)}</td><td><button class="mini" data-invoice="${o.OrderID}">PDF</button></td></tr>`).join('') || '<tr><td colspan="6">No orders yet</td></tr>';
        $('#lowStock').innerHTML = d.lowStock.map(x => `<div class="stock"><b>${esc(x.ProductName)}</b><span>${x.StockQuantity} / threshold ${x.ReorderLevel}</span></div>`).join('') || 'No alerts';
        $('#topProducts').innerHTML = d.topProducts.map(x => `<div class="stock"><b>${esc(x.name)}</b><span>${x.units} units sold</span></div>`).join('')
    } catch (e) {
        alert(e.message)
    }
}
$('#applyDash').onclick = dashboard;
$('#refresh').onclick = () => page === 'dashboard' ? dashboard() : loadModule(page);
$$('.nav').forEach(b => b.onclick = () => navigate(b.dataset.page));

function navigate(p) {
    page = p;
    $$('.nav').forEach(x => x.classList.toggle('active', x.dataset.page === p));
    $('#crumb').textContent = 'WORKSPACE / ' + p.toUpperCase();
    $('#pageTitle').textContent = p === 'dashboard' ? 'Business overview' : configs[p]?.title || p;
    ['dashboardPage', 'modulePage', 'reportsPage', 'activityPage'].forEach(x => $('#' + x).classList.add('hidden'));
    if (p === 'dashboard') {
        $('#dashboardPage').classList.remove('hidden');
        dashboard()
    } else if (p === 'reports') {
        $('#reportsPage').classList.remove('hidden');
        loadReport()
    } else if (p === 'activity') {
        $('#activityPage').classList.remove('hidden');
        loadActivity()
    } else {
        $('#modulePage').classList.remove('hidden');
        loadModule(p)
    }
}
async function loadModule(p) {
    page = p;
    const c = configs[p];
    if (!c) return;
    $('#moduleTitle').textContent = c.title;
    $('#moduleSubtitle').textContent = 'Manage records stored in your database.';
    $('#addBtn').textContent = p === 'orders' ? 'Create order' : p === 'inventory' ? 'Adjust stock' : 'Add record';
    $('#moduleSearch').value = '';
    try {
        if (p === 'orders') rows = await api('/api/orders');
        else if (p === 'inventory') rows = await api('/api/inventory');
        else rows = await api('/api/' + c.endpoint);
        renderModule()
    } catch (e) {
        alert(e.message)
    }
}

function renderModule() {
    const c = configs[page];
    $('#moduleHead').innerHTML = '<tr>' + c.cols.map(x => `<th>${esc(x)}</th>`).join('') + '<th>Actions</th></tr>';
    let shown = rows.filter(r => JSON.stringify(r).toLowerCase().includes($('#moduleSearch').value.toLowerCase()));
    $('#moduleBody').innerHTML = shown.map(r => '<tr>' + c.cols.map(col => {
        let v = r[col];
        if (['UnitPrice', 'CostPrice', 'Total', 'Amount', 'TargetAmount', 'AchievedAmount', 'RefundAmount', 'LineTotal'].includes(col)) v = money(v);
        return `<td>${esc(v??'—')}</td>`
    }).join('') + `<td>${page==='orders'?`<button class="mini" data-detail="${r.OrderID}">Details</button><button class="mini" data-invoice="${r.OrderID}">Invoice</button><select class="mini-select" data-status="${r.OrderID}">${['Pending','Processing','Shipped','Delivered','Cancelled'].map(s=>`<option ${s===r.OrderStatus?'selected':''}>${s}</option>`).join('')}</select>`:page==='inventory'?`<button class="mini" data-adjust="${r.ProductID}">Adjust</button>`:page==='purchases'?`<button class="mini" data-receive="${r.PurchaseOrderID}">Receive</button>`:page==='products'?`<button class="mini" data-edit="${r.ProductID}">Edit</button><button class="mini danger" data-delete="${r.ProductID}">Archive</button>`:'<span>—</span>'}</td></tr>`).join('') || `<tr><td colspan="${c.cols.length+1}">No records</td></tr>`;
    $('#recordCount').textContent = `${shown.length} records`
}
$('#moduleSearch').oninput = renderModule;
$('#moduleBody').addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b) return;
    try {
        if (b.dataset.detail) {
            const d = await api('/api/orders/' + b.dataset.detail);
            showOrder(d)
        } else if (b.dataset.invoice) {
            window.open('/api/orders/' + b.dataset.invoice + '/invoice', '_blank')
        } else if (b.dataset.adjust) {
            await openForm('inventory')
        } else if (b.dataset.receive) {
            await receivePurchase(b.dataset.receive)
        } else if (b.dataset.edit) {
            const r = rows.find(x => String(x.ProductID) === b.dataset.edit);
            await openForm('products', r)
        } else if (b.dataset.delete) {
            if (confirm('Archive product?')) {
                await api('/api/products/' + b.dataset.delete, {
                    method: 'DELETE'
                });
                loadModule(page)
            }
        }
    } catch (e) {
        alert(e.message)
    }
});
$('#moduleBody').addEventListener('change', async e => {
    if (e.target.dataset.status) {
        try {
            await api('/api/orders/' + e.target.dataset.status + '/status', {
                method: 'PATCH',
                body: JSON.stringify({
                    status: e.target.value
                })
            });
            toast('Order updated');
            await loadModule('orders');
            await dashboard()
        } catch (err) {
            alert(err.message)
        }
    }
});

function fieldHTML(name, label, type = 'text', val = '', opts) {
    let input;
    if (opts) {
        input = `<select name="${name}" required><option value="">Select…</option>${opts.map(x=>`<option value="${x.value}" ${String(val)===String(x.value)?'selected':''}>${esc(x.label)}</option>`).join('')}</select>`
    } else input = `<input name="${name}" type="${type}" value="${esc(val)}" ${['number'].includes(type)?'step="any"':''}>`;
    return `<label>${esc(label)}${input}</label>`
}


function lookupOptions(k) {
    const fields = {
        products: {
            value: 'ProductID',
            label: 'ProductName'
        },
        categories: {
            value: 'CategoryID',
            label: 'CategoryName'
        },
        suppliers: {
            value: 'SupplierID',
            label: 'CompanyName'
        },
        employees: {
            value: 'EmployeeID',
            label: 'EmployeeName'
        },
        customers: {
            value: 'CustomerID',
            label: 'CustomerName'
        },
        shippers: {
            value: 'ShipperID',
            label: 'CompanyName'
        },
        paymentMethods: {
            value: 'PaymentMethodID',
            label: 'MethodName'
        },
        expenseCategories: {
            value: 'ExpenseCategoryID',
            label: 'CategoryName'
        }
    };

    const config = fields[k];

    if (!config) return [];

    return (lookups[k] || []).map(x => ({
        value: x[config.value],
        label: x[config.label]
    }));
}

async function openForm(p, record = {}) {
    let fields = configs[p]?.fields || [];
    if (p === 'orders') {
        await orderForm();
        return
    }
    
if (p === 'inventory') {
    await loadLookups();

    const opt = lookupOptions('products');

    $('#modalFields').innerHTML =
        fieldHTML('ProductID', 'Product', null, '', opt) +
        fieldHTML('Quantity', 'Adjustment (+/-)', 'number') +
        fieldHTML('Notes', 'Reason');

    $('#modalTitle').textContent = 'Adjust inventory';

    $('#modal').classList.remove('hidden');

    $('#modalForm').onsubmit = async e => {
        e.preventDefault();

        const b = Object.fromEntries(new FormData(e.target));

        try {
            await api('/api/inventory/adjust', {
                method: 'POST',
                body: JSON.stringify(b)
            });

            closeModal();
            await loadModule('inventory');
            await dashboard();

        } catch (err) {
            alert(err.message);
        }
    };

    return;
}

    let html = fields.map(([name, label, type, required]) => {
        if (type === 'categories' || type === 'suppliers') return fieldHTML(name, label, null, record[name] || '', lookupOptions(type));
        return fieldHTML(name, label, type || 'text', record[name] || '')
    }).join('');
    $('#modalTitle').textContent = (record.ProductID ? 'Edit ' : 'Add ') + configs[p].title;
    $('#modalFields').innerHTML = html;
    $('#modal').classList.remove('hidden');
    $('#modalForm').onsubmit = async e => {
        e.preventDefault();
        const b = Object.fromEntries(new FormData(e.target));
        try {
            await api('/api/' + configs[p].endpoint + (record.ProductID ? '/' + record.ProductID : ''), {
                method: record.ProductID ? 'PUT' : 'POST',
                body: JSON.stringify(b)
            });
            closeModal();
            loadLookups();
            loadModule(p)
        } catch (err) {
            alert(err.message)
        }
    }
}
async function orderForm() {
    await loadLookups();
    const productOptions = lookupOptions('products');
    $('#modalTitle').textContent = 'Create sales order';
    $('#modalFields').innerHTML = fieldHTML('CustomerID', 'Customer', null, '', lookupOptions('customers')) + fieldHTML('EmployeeID', 'Employee', null, '', lookupOptions('employees')) + fieldHTML('ShipperID', 'Shipper', null, '', lookupOptions('shippers')) + fieldHTML('RequiredDate', 'Required date', 'date') + '<label>Products and quantities<textarea name="items" placeholder="ProductID:Quantity,ProductID:Quantity (e.g. 2:3,5:1)" required></textarea></label><label>Notes<input name="Notes"></label>';
    $('#modal').classList.remove('hidden');
    $('#modalForm').onsubmit = async e => {
        e.preventDefault();
        const b = Object.fromEntries(new FormData(e.target));
        try {
            const items = b.items.split(',').map(s => {
                const [ProductID, Quantity] = s.trim().split(':').map(Number);
                return {
                    ProductID,
                    Quantity
                }
            });
            await api('/api/orders', {
                method: 'POST',
                body: JSON.stringify({
                    ...b,
                    CustomerID: Number(b.CustomerID),
                    EmployeeID: Number(b.EmployeeID),
                    ShipperID: Number(b.ShipperID),
                    items
                })
            });
            closeModal();
            await loadModule('orders');
            await dashboard()
        } catch (err) {
            alert(err.message)
        }
    }
}
async function openModuleSpecific(p) {
    await loadLookups();
    const f = [];
    if (p === 'payments') {
        f.push(['OrderID', 'Order ID', 'number'], ['PaymentMethodID', 'Payment method', null, 'paymentMethods'], ['Amount', 'Amount', 'number'], ['PaymentStatus', 'Status', null, ['Paid', 'Partial', 'Refunded', 'Failed']], ['TransactionReference', 'Reference']);
    } else if (p === 'purchases') {
        f.push(['SupplierID', 'Supplier', null, 'suppliers'], ['EmployeeID', 'Employee', null, 'employees'], ['ExpectedDate', 'Expected date', 'date'], ['items', 'ProductID:Quantity:UnitCost (comma-separated)'], ['Notes', 'Notes']);
    } else if (p === 'expenses') {
        f.push(['ExpenseCategoryID', 'Category', null, 'expenseCategories'], ['EmployeeID', 'Employee', null, 'employees'], ['ExpenseDate', 'Date', 'date'], ['Amount', 'Amount', 'number'], ['PaymentStatus', 'Payment status', null, ['Paid', 'Unpaid']], ['VendorName', 'Vendor'], ['Description', 'Description']);
    } else if (p === 'returns') {
        f.push(['OrderID', 'Order ID', 'number'], ['CustomerID', 'Customer', null, 'customers'], ['EmployeeID', 'Employee', null, 'employees'], ['ReturnReason', 'Reason'], ['Resolution', 'Resolution', null, ['Refund', 'Exchange', 'StoreCredit']], ['items', 'Items: OrderDetailID:Quantity (comma-separated)']);
    } else if (p === 'targets') {
        f.push(['EmployeeID', 'Employee', null, 'employees'], ['TargetMonth', 'Month', 'date'], ['TargetAmount', 'Target amount', 'number']);
    } else if (p === 'interactions') {
        f.push(['CustomerID', 'Customer', null, 'customers'], ['EmployeeID', 'Employee', null, 'employees'], ['InteractionType', 'Type', null, ['Call', 'Email', 'Meeting', 'Visit', 'Other']], ['InteractionDate', 'Date/time', 'datetime-local'], ['Subject', 'Subject'], ['Description', 'Description'], ['FollowUpDate', 'Follow-up', 'date']);
    }
    $('#modalFields').innerHTML = f.map(([name, label, type, opt]) => fieldHTML(name, label, type || 'text', '', typeof opt === 'string' ? lookupOptions(opt) : Array.isArray(opt) ? opt.map(x => ({
        value: x,
        label: x
    })) : undefined)).join('');
    $('#modalTitle').textContent = 'Add ' + configs[p].title;
    $('#modal').classList.remove('hidden');
    $('#modalForm').onsubmit = async e => {
        e.preventDefault();
        const b = Object.fromEntries(new FormData(e.target));
        try {
            if (p === 'returns') b.items = b.items.split(',').map(x => {
                const [OrderDetailID, Quantity] = x.trim().split(':').map(Number);
                return {
                    OrderDetailID,
                    Quantity
                }
            });
            if (p === 'purchases') b.items = b.items.split(',').map(x => {
                const [ProductID, QuantityOrdered, UnitCost] = x.trim().split(':').map(Number);
                return {
                    ProductID,
                    QuantityOrdered,
                    UnitCost
                }
            });
            await api('/api/' + configs[p].endpoint, {
                method: 'POST',
                body: JSON.stringify(b)
            });
            closeModal();
            loadModule(p);
            loadLookups()
        } catch (err) {
            alert(err.message)
        }
    }
}
$('#addBtn').onclick = async () => {
    if (['payments', 'purchases', 'expenses', 'returns', 'targets', 'interactions'].includes(page)) openModuleSpecific(page);
    else openForm(page)
};

function closeModal() {
    $('#modal').classList.add('hidden')
}
$('#modalClose').onclick = $('#modalCancel').onclick = closeModal;
async function receivePurchase(id) {
    const lines = await api('/api/purchase-details/' + id);
    const text = lines.map(x => `${x.PurchaseOrderDetailID} ${x.ProductName}: ${x.QuantityOrdered-x.QuantityReceived} pending`).join('\n');
    const val = prompt('Enter received quantities as DetailID:Quantity comma-separated.\n' + text);
    if (!val) return;
    const items = val.split(',').map(x => {
        const [PurchaseOrderDetailID, QuantityReceived] = x.trim().split(':').map(Number);
        return {
            PurchaseOrderDetailID,
            QuantityReceived
        }
    });
    await api('/api/purchases/' + id + '/receive', {
        method: 'POST',
        body: JSON.stringify({
            items
        })
    });
    toast('Received');
    loadModule('purchases')
}

function showOrder(d) {
    $('#modalTitle').textContent = 'Order #' + d.order.OrderID + ' details';
    $('#modalFields').innerHTML = `<p><b>${esc(d.order.CustomerName)}</b> · ${d.order.OrderStatus}</p><table><thead><tr><th>Product</th><th>Qty</th><th>Unit price</th><th>Total</th></tr></thead><tbody>${d.items.map(x=>`<tr><td>${esc(x.ProductName)}</td><td>${x.Quantity}</td><td>${money(x.UnitPrice)}</td><td>${money(x.Quantity*x.UnitPrice)}</td></tr>`).join('')}</tbody></table><button type="button" class="primary" onclick="window.open('/api/orders/${d.order.OrderID}/invoice','_blank')">Download invoice</button><p>Payments: ${d.payments.map(x=>`${x.MethodName}: ${money(x.Amount)} (${x.PaymentStatus})`).join(', ')||'none'}</p>`;
    $('#modal').classList.remove('hidden');
    $('#modalForm').onsubmit = e => e.preventDefault()
}

function exportCSV(arr, name) {
    if (!arr.length) return toast('Nothing to export');
    const csv = [Object.keys(arr[0]).join(','), ...arr.map(x => Object.values(x).map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(','))].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], {
        type: 'text/csv'
    }));
    a.download = name;
    a.click()
};
$('#exportBtn').onclick = () => exportCSV(rows, page + '.csv');
async function loadReport() {
    try {
        reportRows = await api('/api/reports' + dateParams('report'));
        $('#reportBody').innerHTML = reportRows.map(x => `<tr><td>#${x.OrderID}</td><td>${x.OrderDate}</td><td>${esc(x.CustomerName)}</td><td>${esc(x.ProductName)}</td><td>${x.Quantity}</td><td>${money(x.LineTotal)}</td><td>${money(x.Profit)}</td></tr>`).join('');
        $('#reportRevenue').textContent = money(reportRows.reduce((s, x) => s + Number(x.LineTotal), 0));
        $('#reportUnits').textContent = reportRows.reduce((s, x) => s + Number(x.Quantity), 0);
        $('#reportTransactions').textContent = new Set(reportRows.map(x => x.OrderID)).size;
        $('#reportProfit').textContent = money(reportRows.reduce((s, x) => s + Number(x.Profit), 0))
    } catch (e) {
        alert(e.message)
    }
}
$('#loadReport').onclick = loadReport;
$('#reportExport').onclick = () => exportCSV(reportRows, 'sales-report.csv');
// async function loadActivity() {
//     try {
//         const d = await api('/api/history');
//         $('#activityBody').innerHTML = d.activity.map(x => `<tr><td>${x.CreatedAt}</td><td>${esc(x.ActionType)}</td><td>${esc(x.EntityName)}</td><td>${x.EntityID??'—'}</td><td>${esc(x.Details||'')}</td></tr>`).join('');
//         $('#statusBody').innerHTML = d.status.map(x => `<tr><td>${x.ChangeDate}</td><td>#${x.OrderID}</td><td>${esc(x.PreviousStatus||'')}</td><td>${esc(x.NewStatus)}</td><td>${esc(x.Notes||'')}</td></tr>`).join('')
//     } catch (e) {
//         alert(e.message)
//     }
// }


// Store history records received from the database
let activityHistory = [];
let statusHistory = [];

// Remember selected records
const selectedActivityIds = new Set();
const selectedStatusIds = new Set();

// Update selected record count
function updateHistorySelectionCount() {
    const total =
        selectedActivityIds.size +
        selectedStatusIds.size;

    $('#selectedHistoryCount').textContent =
        `${total} selected`;
}

// Load both history tables
async function loadActivity() {
    try {
        const d = await api('/api/history');

        activityHistory = d.activity || [];
        statusHistory = d.status || [];

        // Remove selections for records no longer returned
        const activityAvailable = new Set(
            activityHistory.map(x => Number(x.ActivityID))
        );

        const statusAvailable = new Set(
            statusHistory.map(x => Number(x.HistoryID))
        );

        for (const id of selectedActivityIds) {
            if (!activityAvailable.has(id)) {
                selectedActivityIds.delete(id);
            }
        }

        for (const id of selectedStatusIds) {
            if (!statusAvailable.has(id)) {
                selectedStatusIds.delete(id);
            }
        }

        renderHistory();

    } catch (e) {
        alert(e.message);
    }
}


// Search and display history
function renderHistory() {
    const search = $('#historySearch').value
        .trim()
        .toLowerCase();

    const activity = activityHistory.filter(x =>
        JSON.stringify(x).toLowerCase().includes(search)
    );

    const status = statusHistory.filter(x =>
        JSON.stringify(x).toLowerCase().includes(search)
    );

    $('#activityBody').innerHTML = activity.map(x => `
        <tr>
            <td>
                <input
                    type="checkbox"
                    class="history-checkbox"
                    data-type="activity"
                    data-id="${x.ActivityID}"
                    ${selectedActivityIds.has(Number(x.ActivityID)) ? 'checked' : ''}
                >
            </td>
            <td>${esc(x.CreatedAt)}</td>
            <td>${esc(x.ActionType)}</td>
            <td>${esc(x.EntityName)}</td>
            <td>${esc(x.EntityID ?? '—')}</td>
            <td>${esc(x.Details || '')}</td>
        </tr>
    `).join('') ||
    '<tr><td colspan="6">No matching activity history found.</td></tr>';

    $('#statusBody').innerHTML = status.map(x => `
        <tr>
            <td>
                <input
                    type="checkbox"
                    class="history-checkbox"
                    data-type="status"
                    data-id="${x.HistoryID}"
                    ${selectedStatusIds.has(Number(x.HistoryID)) ? 'checked' : ''}
                >
            </td>
            <td>${esc(x.ChangeDate)}</td>
            <td>#${esc(x.OrderID)}</td>
            <td>${esc(x.PreviousStatus || '')}</td>
            <td>${esc(x.NewStatus)}</td>
            <td>${esc(x.Notes || '')}</td>
        </tr>
    `).join('') ||
    '<tr><td colspan="6">No matching status history found.</td></tr>';

    // Update select-all checkboxes
    $('#selectAllActivity').checked =
        activity.length > 0 &&
        activity.every(x =>
            selectedActivityIds.has(Number(x.ActivityID))
        );

    $('#selectAllStatus').checked =
        status.length > 0 &&
        status.every(x =>
            selectedStatusIds.has(Number(x.HistoryID))
        );

    updateHistorySelectionCount();
}


// Search history immediately while typing
$('#historySearch').addEventListener('input', renderHistory);


// Individual checkbox selection
$('#activityBody').addEventListener('change', e => {
    if (!e.target.matches('.history-checkbox')) return;

    const id = Number(e.target.dataset.id);

    if (e.target.checked) {
        selectedActivityIds.add(id);
    } else {
        selectedActivityIds.delete(id);
    }

    renderHistory();
});

$('#statusBody').addEventListener('change', e => {
    if (!e.target.matches('.history-checkbox')) return;

    const id = Number(e.target.dataset.id);

    if (e.target.checked) {
        selectedStatusIds.add(id);
    } else {
        selectedStatusIds.delete(id);
    }

    renderHistory();
});


// Select all visible activity records
$('#selectAllActivity').addEventListener('change', e => {
    const search = $('#historySearch').value.trim().toLowerCase();

    const visible = activityHistory.filter(x =>
        JSON.stringify(x).toLowerCase().includes(search)
    );

    visible.forEach(x => {
        const id = Number(x.ActivityID);

        if (e.target.checked) {
            selectedActivityIds.add(id);
        } else {
            selectedActivityIds.delete(id);
        }
    });

    renderHistory();
});


// Select all visible status records
$('#selectAllStatus').addEventListener('change', e => {
    const search = $('#historySearch').value.trim().toLowerCase();

    const visible = statusHistory.filter(x =>
        JSON.stringify(x).toLowerCase().includes(search)
    );

    visible.forEach(x => {
        const id = Number(x.HistoryID);

        if (e.target.checked) {
            selectedStatusIds.add(id);
        } else {
            selectedStatusIds.delete(id);
        }
    });

    renderHistory();
});


// Delete selected history
$('#deleteSelectedHistory').onclick = async () => {

    const activityIds = [...selectedActivityIds];
    const statusIds = [...selectedStatusIds];

    if (activityIds.length + statusIds.length === 0) {
        alert('Please select history records first.');
        return;
    }

    if (!confirm(
        `Delete ${activityIds.length + statusIds.length} selected history records permanently?`
    )) return;

    try {
        const result = await api('/api/history/selected', {
            method: 'DELETE',
            body: JSON.stringify({
                activityIds,
                statusIds
            })
        });

        selectedActivityIds.clear();
        selectedStatusIds.clear();

        toast(
            `Deleted ${result.activityDeleted + result.statusDeleted} records`
        );

        await loadActivity();

    } catch (e) {
        alert(e.message);
    }
};


// Refresh history
$('#refreshActivity').onclick = loadActivity;


// Keep your existing date-based deletion feature
$('#deleteHistory').onclick = async () => {

    if (!confirm(
        'Permanently delete history in this date range?'
    )) return;

    try {
        const d = await api('/api/history', {
            method: 'DELETE',
            body: JSON.stringify({
                from: $('#historyFrom').value,
                to: $('#historyTo').value,
                kind: $('#historyKind').value
            })
        });

        selectedActivityIds.clear();
        selectedStatusIds.clear();

        toast(
            `Deleted ${d.activityDeleted + d.statusDeleted} history records`
        );

        await loadActivity();

    } catch (e) {
        alert(e.message);
    }
};

// Ye upr wla function gpt sy lia hua he problems ho skti hein

$('#refreshActivity').onclick = loadActivity;
$('#deleteHistory').onclick = async () => {
    if (!confirm('Permanently delete selected history in this date range? This cannot be undone.')) return;
    try {
        const d = await api('/api/history', {
            method: 'DELETE',
            body: JSON.stringify({
                from: $('#historyFrom').value,
                to: $('#historyTo').value,
                kind: $('#historyKind').value
            })
        });
        toast(`Deleted ${d.activityDeleted+d.statusDeleted} history records`);
        loadActivity()
    } catch (e) {
        alert(e.message)
    }
};
$('#recentOrders').addEventListener('click', e => {
    const b = e.target.closest('[data-invoice]');
    if (b) window.open('/api/orders/' + b.dataset.invoice + '/invoice', '_blank')
});

// Appearance and responsive navigation (presentation only; business logic remains unchanged).
const dashboardThemes = [
    'midnight', 'sea', 'minimal', 'flat', 'glass', 'neo', 'brutal', 'bento', 'skeuo'
];

function applyDashboardTheme(theme) {
    const selected = dashboardThemes.includes(theme) ? theme : 'midnight';
    document.body.dataset.theme = selected;
    const picker = $('#themeSelect');
    if (picker) picker.value = selected;
    try {
        localStorage.setItem('salesInsightsTheme', selected);
    } catch (e) {
        // Theme still applies for this session when browser storage is unavailable.
    }
}

function initAppearance() {
    let savedTheme = 'midnight';
    try {
        savedTheme = localStorage.getItem('salesInsightsTheme') || 'midnight';
    } catch (e) {}
    applyDashboardTheme(savedTheme);

    const picker = $('#themeSelect');
    if (picker) {
        picker.addEventListener('change', e => applyDashboardTheme(e.target.value));
    }

    const menuButton = $('#mobileMenuToggle');
    const sidebar = $('.sidebar');
    if (menuButton && sidebar) {
        menuButton.addEventListener('click', () => {
            const isOpen = sidebar.classList.toggle('mobile-open');
            menuButton.setAttribute('aria-expanded', String(isOpen));
            menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
            menuButton.textContent = isOpen ? '×' : '☰';
        });

        $$('.nav').forEach(button => button.addEventListener('click', () => {
            sidebar.classList.remove('mobile-open');
            menuButton.setAttribute('aria-expanded', 'false');
            menuButton.setAttribute('aria-label', 'Open navigation');
            menuButton.textContent = '☰';
        }));

        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') {
                sidebar.classList.remove('mobile-open');
                menuButton.setAttribute('aria-expanded', 'false');
                menuButton.setAttribute('aria-label', 'Open navigation');
                menuButton.textContent = '☰';
            }
        });
    }
}


// Lightweight 2D business movement. Animations are started only by confirmed SSE events.
(() => {
    const dock = $('#worldDock');
    const movingIcon = $('#opsMovingIcon');
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
    let paused = false;
    const iconMarkup = name => `<svg focusable="false" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
    const stop = id => document.getElementById(id)?.classList.add('is-active');
    const clearStops = () => document.querySelectorAll('.ops-stop.is-active').forEach(node => node.classList.remove('is-active'));

    const pendingMoves = [];
    let moveInProgress = false;
    let finishTimer = null;
    let currentFinish = null;
    let currentStartedAt = 0;
    let currentRemaining = 0;

    function runNextMove() {
        if (moveInProgress || paused || !pendingMoves.length || !dock || !movingIcon) return;
        const job = pendingMoves.shift();
        moveInProgress = true;
        dock.classList.remove('hidden', 'world-minimized');
        clearStops();
        job.activeStops.forEach(stop);
        $('#worldEventTitle').textContent = job.title;
        $('#worldEventDetail').textContent = job.detail;
        movingIcon.innerHTML = iconMarkup(job.icon);
        movingIcon.className = `ops-moving-icon ${job.routeClass}`;
        movingIcon.style.animation = '';
        movingIcon.hidden = false;
        let finished = false;
        const finish = () => {
            if (finished) return;
            finished = true;
            clearTimeout(finishTimer);
            movingIcon.onanimationend = null;
            movingIcon.classList.remove(job.routeClass);
            movingIcon.classList.add('motion-arrived');
            moveInProgress = false;
            currentFinish = null;
            currentRemaining = 0;
            runNextMove();
        };
        if (reducedMotion) {
            movingIcon.classList.add('motion-static');
            movingIcon.style.animation = 'none';
            currentFinish = finish;
            currentRemaining = 350;
            currentStartedAt = performance.now();
            finishTimer = setTimeout(finish, currentRemaining);
            return;
        }
        movingIcon.onanimationend = finish;
        const duration = job.routeClass === 'move-plane' ? 3300 :
            job.routeClass === 'move-truck' ? 3100 :
            job.routeClass.startsWith('move-forklift') ? 2900 :
            job.routeClass === 'move-package' ? 2700 : 1900;
        currentFinish = finish;
        currentRemaining = duration + 250;
        currentStartedAt = performance.now();
        finishTimer = setTimeout(finish, currentRemaining);
    }

    function move(icon, routeClass, title, detail, activeStops = []) {
        if (!dock || !movingIcon) return;
        pendingMoves.push({ icon, routeClass, title, detail, activeStops });
        if (pendingMoves.length > 25) pendingMoves.shift();
        runNextMove();
    }

    window.businessWorld2D = {
        trigger(event) {
            if (!event || !event.type) return;
            const id = event.entityId ? ` #${event.entityId}` : '';
            const time = event.occurredAt ? new Date(event.occurredAt).toLocaleTimeString() : new Date().toLocaleTimeString();
            const qty = event.quantity != null ? ` · ${Number(event.quantity).toLocaleString()} units` : '';
            const label = event.label ? ` · ${event.label}` : '';
            const detail = `${time}${label}${qty}`;
            const type = event.type;

            if (type === 'order:created') {
                move('package', 'move-package', `New order${id} · recorded`, `${detail} · package added to the order flow`, ['opsOrder']);
            } else if (type === 'order:status' && event.status === 'Processing') {
                move('package', 'move-package', `Order${id} · processing`, `${detail} · order package moving to shipping`, ['opsOrder', 'opsShipping']);
            } else if (type === 'shipment:dispatched') {
                move('plane', 'move-plane', `Shipment${id} · dispatched`, `${detail} · illustrative route animation; not carrier or GPS tracking`, ['opsWarehouse', 'opsShipping']);
            } else if (type === 'shipment:delivered') {
                move('truck', 'move-truck', `Shipment${id} · delivered`, `${detail} · delivery status confirmed by the application`, ['opsShipping', 'opsDestination']);
            } else if (type === 'inventory:stock-in' || type === 'product:created' || type === 'purchase:received' || type === 'return:restocked') {
                move('forklift', 'move-forklift-in', 'Stock received · warehouse', `${detail} · stock-in event confirmed`, ['opsWarehouse']);
            } else if (type === 'inventory:stock-out') {
                move('forklift', 'move-forklift-out', 'Stock picked · warehouse', `${detail} · stock-out event confirmed`, ['opsWarehouse', 'opsShipping']);
            } else if (type === 'inventory:low-stock') {
                move('warehouse', 'move-alert', 'Low stock warning', `${detail} · check the product reorder level`, ['opsWarehouse']);
            } else if (type === 'employee:created' || type === 'employee:updated') {
                move('employee', 'move-record', 'Employee record updated', detail, ['opsWarehouse']);
            } else if (type === 'customer:created' || type === 'customer:updated') {
                move('employee', 'move-record', 'Customer record updated', detail, ['opsDestination']);
            } else if (type === 'sales:recorded') {
                move('package', 'move-package', `Sale${id} · confirmed`, `${detail} · transaction recorded`, ['opsOrder', 'opsShipping']);
            } else if (type.startsWith('supplier:')) {
                move('warehouse', 'move-record', 'Supplier record updated', detail, ['opsWarehouse']);
            } else if (type === 'purchase:created') {
                move('package', 'move-package', `Purchase${id} · created`, `${detail} · awaiting receipt confirmation`, ['opsOrder', 'opsWarehouse']);
            } else if (type === 'invoice:generated') {
                $('#worldEventTitle').textContent = `Invoice${id} · generated`;
                $('#worldEventDetail').textContent = detail;
                dock?.classList.remove('hidden', 'world-minimized');
            }
        },
        syncSnapshot(snapshot) {
            const count = snapshot?.inventory?.productCount || 0;
            const units = Number(snapshot?.inventory?.units || 0).toLocaleString();
            const status = $('#worldStatus');
            if (status) status.textContent = `Live · ${count} products · ${units} units in stock`;
        },
        pause() {
            paused = !paused;
            document.body.classList.toggle('ops-motion-paused', paused);
            $('#worldPause').textContent = paused ? '▶' : 'Ⅱ';
            if (!paused) runNextMove();
            $('#worldPause').setAttribute('aria-label', paused ? 'Resume movement' : 'Pause movement');
        }
    };

    $('#worldPause')?.addEventListener('click', () => window.businessWorld2D.pause());
    $('#worldMinimize')?.addEventListener('click', () => dock?.classList.toggle('world-minimized'));
    $('#worldOpenNav')?.addEventListener('click', () => {
        dock?.classList.remove('hidden', 'world-minimized');
        dock?.scrollIntoView?.({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) document.body.classList.add('ops-tab-hidden');
        else document.body.classList.remove('ops-tab-hidden');
    });
    window.addEventListener('beforeunload', () => window.liveBusinessStream?.close());
})();

let liveReconnectCount=0, liveRefreshTimer=null;
function scheduleLiveRefresh(target){clearTimeout(liveRefreshTimer);liveRefreshTimer=setTimeout(()=>{if(target==='dashboard')dashboard();else if(target==='reports')loadReport();else loadModule(target);},220);}
function startLiveBusinessEvents(){
    if(!window.EventSource||window.liveBusinessStream)return;
    const seenLiveEventIds=new Set();
    const status=$('#worldStatus');
    const connect=()=>{const stream=new EventSource('/api/events');window.liveBusinessStream=stream;
        stream.addEventListener('ready',()=>{liveReconnectCount=0;if(status)status.textContent='Live · authenticated session';});
        stream.addEventListener('business',async e=>{let event;try{event=JSON.parse(e.data);}catch{return;}if(!event.eventId||!event.type||seenLiveEventIds.has(event.eventId))return;seenLiveEventIds.add(event.eventId);if(seenLiveEventIds.size>500){const first=seenLiveEventIds.values().next().value;seenLiveEventIds.delete(first);}window.businessWorld2D?.trigger(event);if(event.type==='inventory:low-stock')toast(`Low stock warning${event.label?' · '+event.label:''}`);if(event.type.startsWith('inventory:')||event.type==='return:restocked')api('/api/live-state').then(snapshot=>window.businessWorld2D?.syncSnapshot(snapshot)).catch(()=>{});if(event.type==='shipment:dispatched')toast(`Shipment #${event.entityId} dispatch recorded · visual route simulation`);else if(event.type==='shipment:delivered')toast(`Shipment #${event.entityId} delivery status confirmed`);
            if(page==='dashboard')scheduleLiveRefresh('dashboard');
            else if(page==='inventory'&&(event.type.startsWith('inventory:')||event.type==='product:created'||event.type==='purchase:received'))scheduleLiveRefresh('inventory');
            else if(page==='orders'&&(event.type.startsWith('order:')||event.type.startsWith('shipment:')))scheduleLiveRefresh('orders');
            else if(page==='customers'&&event.type.startsWith('customer:'))scheduleLiveRefresh('customers');
            else if(page==='suppliers'&&(event.type.startsWith('supplier:')||event.type.startsWith('purchase:')))scheduleLiveRefresh('suppliers');
            else if(page==='employees'&&event.type.startsWith('employee:'))scheduleLiveRefresh('employees');
            else if(page==='products'&&(event.type==='product:created'||event.type.startsWith('inventory:')))scheduleLiveRefresh('products');
            else if(page==='purchases'&&event.type.startsWith('purchase:'))scheduleLiveRefresh('purchases');
            else if(page==='reports'&&event.type==='sales:recorded')scheduleLiveRefresh('reports');
        });
        stream.onerror=()=>{liveReconnectCount++;if(status)status.textContent=`Reconnecting live feed… (${Math.min(liveReconnectCount,9)})`;};
    };
    connect();
    api('/api/live-state').then(snapshot=>window.businessWorld2D?.syncSnapshot(snapshot)).catch(()=>{if(status)status.textContent='Live feed connected · snapshot unavailable';});
}

initAppearance();

checkLogin().catch(e => $('#loginError').textContent = e.message);
