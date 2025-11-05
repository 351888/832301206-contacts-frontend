// 通讯录应用的主要JavaScript文件
document.addEventListener('DOMContentLoaded', function() {
    // API基础URL
    const API_URL = 'http://localhost:8001/';
    
    // DOM元素
    const contactList = document.getElementById('contactList');
    const contactForm = document.getElementById('contactForm');
    const contactFormElement = document.getElementById('contactFormElement');
    const noContactSelected = document.getElementById('noContactSelected');
    const formTitle = document.getElementById('formTitle');
    const contactIdInput = document.getElementById('contactId');
    const nameInput = document.getElementById('name');
    const phoneInput = document.getElementById('phone');
    const emailInput = document.getElementById('email');
    const addressInput = document.getElementById('address');
    const addContactBtn = document.getElementById('addContactBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const deleteBtn = document.getElementById('deleteBtn');
    const searchInput = document.getElementById('searchInput');
    
    // 当前联系人列表
    let contacts = [];
    // 移除本地缓存逻辑，所有数据依赖后端数据库
    
    // 初始化应用
    init();
    
    // 初始化函数
    function init() {
        // 加载联系人列表
        loadContacts();
        
        // 添加事件监听器
        addContactBtn.addEventListener('click', showAddContactForm);
        cancelBtn.addEventListener('click', hideContactForm);
        deleteBtn.addEventListener('click', deleteContact);
        contactFormElement.addEventListener('submit', saveContact);
        searchInput.addEventListener('input', filterContacts);
    }
    
    // 加载联系人列表
    function loadContacts() {
        fetch(`${API_URL}api/contacts`)
            .then(response => response.json())
            .then(data => {
                contacts = Array.isArray(data) ? data : [];
                renderContactList(contacts);
            })
            .catch(error => {
                console.error('加载联系人失败:', error);
                alert('后端不可用或数据库连接失败，请检查服务器与数据库配置。');
                contacts = [];
                renderContactList(contacts);
            });
    }
    
    // 渲染联系人列表
    function renderContactList(contactsToRender) {
        contactList.innerHTML = '';
        
        if (contactsToRender.length === 0) {
            contactList.innerHTML = '<div class="no-contacts">没有找到联系人</div>';
            return;
        }
        
        contactsToRender.forEach(contact => {
            const contactItem = document.createElement('div');
            contactItem.className = 'contact-item';
            contactItem.dataset.id = contact.id;
            contactItem.innerHTML = `
                <div class="contact-name">${contact.name}</div>
                <div class="contact-phone">${contact.phone}</div>
            `;
            
            contactItem.addEventListener('click', () => {
                showContactDetails(contact);
            });
            
            contactList.appendChild(contactItem);
        });
    }
    
    // 显示联系人详情
    function showContactDetails(contact) {
        // 移除之前的活动项
        const activeItems = document.querySelectorAll('.contact-item.active');
        activeItems.forEach(item => item.classList.remove('active'));
        
        // 设置当前项为活动项
        const currentItem = document.querySelector(`.contact-item[data-id="${contact.id}"]`);
        if (currentItem) {
            currentItem.classList.add('active');
        }
        
        // 填充表单
        contactIdInput.value = contact.id;
        nameInput.value = contact.name;
        phoneInput.value = contact.phone;
        emailInput.value = contact.email || '';
        addressInput.value = contact.address || '';
        
        // 显示表单
        formTitle.textContent = '编辑联系人';
        noContactSelected.style.display = 'none';
        contactForm.style.display = 'block';
        deleteBtn.style.display = 'block';
    }
    
    // 显示添加联系人表单
    function showAddContactForm() {
        // 清空表单
        contactFormElement.reset();
        contactIdInput.value = '';
        
        // 显示表单
        formTitle.textContent = '添加联系人';
        noContactSelected.style.display = 'none';
        contactForm.style.display = 'block';
        deleteBtn.style.display = 'none';
        
        // 移除活动项
        const activeItems = document.querySelectorAll('.contact-item.active');
        activeItems.forEach(item => item.classList.remove('active'));
    }
    
    // 隐藏联系人表单
    function hideContactForm() {
        contactForm.style.display = 'none';
        noContactSelected.style.display = 'flex';
        
        // 移除活动项
        const activeItems = document.querySelectorAll('.contact-item.active');
        activeItems.forEach(item => item.classList.remove('active'));
    }
    
    // 保存联系人
    function saveContact(e) {
        e.preventDefault();
        
        const contactData = {
            name: nameInput.value,
            phone: phoneInput.value,
            email: emailInput.value,
            address: addressInput.value
        };
        
        const contactId = contactIdInput.value;
        
        if (contactId) {
            // 更新联系人
            updateContact(contactId, contactData);
        } else {
            // 添加新联系人
            addContact(contactData);
        }
    }
    
    // 添加联系人
    function addContact(contactData) {
        fetch(`${API_URL}api/contacts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(contactData)
        })
        .then(response => response.json())
        .then(data => {
            if (data.id) {
                // 添加成功，重新加载联系人列表
                loadContacts();
                hideContactForm();
            } else {
                alert('添加联系人失败: ' + (data.error || '未知错误'));
            }
        })
        .catch(error => {
            console.error('添加联系人失败:', error);
            alert('添加失败：后端不可用或数据库异常。');
        });
    }
    
    // 更新联系人
    function updateContact(contactId, contactData) {
        fetch(`${API_URL}api/contacts/${contactId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(contactData)
        })
        .then(response => response.json())
        .then(data => {
            if (data.message) {
                // 更新成功，重新加载联系人列表
                loadContacts();
                hideContactForm();
            } else {
                alert('更新联系人失败: ' + (data.error || '未知错误'));
            }
        })
        .catch(error => {
            console.error('更新联系人失败:', error);
            alert('更新失败：后端不可用或数据库异常。');
        });
    }
    
    // 删除联系人
    function deleteContact() {
        const contactId = contactIdInput.value;
        
        if (!contactId) {
            return;
        }
        
        if (!confirm('确定要删除这个联系人吗？')) {
            return;
        }
        
        fetch(`${API_URL}api/contacts/${contactId}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            if (data.message) {
                // 删除成功，重新加载联系人列表
                loadContacts();
                hideContactForm();
            } else {
                alert('删除联系人失败: ' + (data.error || '未知错误'));
            }
        })
        .catch(error => {
            console.error('删除联系人失败:', error);
            alert('删除失败：后端不可用或数据库异常。');
        });
    }
    
    // 过滤联系人
    function filterContacts() {
        const searchTerm = searchInput.value.toLowerCase();
        
        if (!searchTerm) {
            renderContactList(contacts);
            return;
        }
        
        const filteredContacts = contacts.filter(contact => {
            return (
                contact.name.toLowerCase().includes(searchTerm) ||
                contact.phone.toLowerCase().includes(searchTerm) ||
                (contact.email && contact.email.toLowerCase().includes(searchTerm)) ||
                (contact.address && contact.address.toLowerCase().includes(searchTerm))
            );
        });
        
        renderContactList(filteredContacts);
    }
});