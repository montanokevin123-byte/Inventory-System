import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
    getFirestore, collection, addDoc, onSnapshot, query, orderBy, deleteDoc, doc 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// 1. FIREBASE CONFIGURATION (PALITAN MO ITO)
const firebaseConfig = {
     apiKey: "AIzaSyBrpISoWBvpeqcZQYjv_IqvxSv9smoD68Q",
  authDomain: "studio-5759948097-33800.firebaseapp.com",
  projectId: "studio-5759948097-33800",
  storageBucket: "studio-5759948097-33800.firebasestorage.app",
  messagingSenderId: "835259194032",
  appId: "1:835259194032:web:dc67cc1dd5c6456c643975"
};

// 2. INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const colRef = collection(db, 'inventory');

// 3. READ DATA (REAL-TIME)
const q = query(colRef, orderBy('item_name', 'asc'));
onSnapshot(q, (snapshot) => {
    const list = document.getElementById('inventoryList');
    document.getElementById('status').innerText = "Connected to SAFERPH Cloud (Live)";
    list.innerHTML = ''; 

    snapshot.docs.forEach(docSnap => {
        const item = docSnap.data();
        const id = docSnap.id;

        const row = `
            <tr>
                <td>${item.item_name}</td>
                <td>${item.category}</td>
                <td>${item.serial_no}</td>
                <td>${item.quantity}</td>
                <td>
                    <span class="status-badge ${item.isServiceable ? 'serviceable' : 'unserviceable'}">
                        ${item.isServiceable ? 'READY' : 'DEFECTIVE'}
                    </span>
                </td>
                <td><button class="del-btn" data-id="${id}">Delete</button></td>
            </tr>
        `;
        list.innerHTML += row;
    });

    // Delete Logic
    document.querySelectorAll('.del-btn').forEach(btn => {
        btn.onclick = async (e) => {
            const id = e.target.getAttribute('data-id');
            if(confirm("Confirm deletion?")) {
                await deleteDoc(doc(db, 'inventory', id));
            }
        };
    });
});

// 4. WRITE DATA (SAVE BUTTON)
document.getElementById('saveBtn').onclick = async () => {
    const name = document.getElementById('itemName').value;
    const serial = document.getElementById('serialNo').value;
    const cat = document.getElementById('category').value;
    const qty = document.getElementById('quantity').value;
    const serviceable = document.getElementById('isServiceable').checked; // BOOLEAN VALUE

    if(name && qty) {
        try {
            await addDoc(colRef, {
                item_name: name,
                serial_no: serial,
                category: cat,
                quantity: parseInt(qty), // INTEGER VALUE
                isServiceable: serviceable, // BOOLEAN (True/False)
                timestamp: new Date()
            });
            // Reset Inputs
            document.querySelectorAll('input').forEach(i => i.type !== 'checkbox' ? i.value = '' : null);
        } catch (err) {
            alert("Error: " + err.message);
        }
    } else {
        alert("Please fill up the Name and Quantity.");
    }
};