const cl = console.log;

const cartForm = document.getElementById('cartForm')
const cartContainer = document.getElementById('cartContainer')
const userIdcontrol = document.getElementById('userId')
const datecontrol = document.getElementById('date')
const productIdcontrol = document.getElementById('productId')
const quantitycontrol = document.getElementById('quantity')
const addcartbtn = document.getElementById('addcartbtn')
const updatecartbtn = document.getElementById('updatecartbtn')
const spinner = document.getElementById('spinner')


const BASE_URL = `https://fakestoreapi.com`
const CART_URL = `https://fakestoreapi.com/carts`

let CartArr = []

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })

}

function togglespinner(flag) {
    if (flag) {
        spinner.classList.remove('d-none')
    } else {
        spinner.classList.add('d-none')
    }
}

//generic function 
function makeApicall(api_url, method_name, msg_body = null) {
    msg_body = msg_body ? JSON.stringify(msg_body) : null

    return fetch(api_url, {
        method: method_name,
        body: msg_body,
        headers: {
            "Content-Type": "application/json",
            auth: 'Token From LS'
        }

    })
        .then(resobj => {
            return resobj.json().then(res => {
                if (!resobj.ok) {
                    let err = res.error || resobj.statusText || "Something Went Wrong"
                    throw new Error(err)
                }
                return res
            })
                .finally(() => {
                    togglespinner()
                })
        })
}

//read

function createcartscard(arr) {
    let result = '';
    for (let i = arr.length - 1; i >= 0; i--) {
        result += `
        <div class="col-md-4 mb-3 mt-5" id="${arr[i].id}">
            <div class="card h-100">

                <div class="card-body">
                    <h5 class="card-title">Cart ID : ${arr[i].id}</h5>
                    <p>UserId : ${arr[i].userId}</p>
                    <p>Date : ${arr[i].date}</p>

                    <h6>Products :</h6>
                    ${arr[i].products.map(p => `
                        <p>
                          Product ID : ${p.productId} 
                          | Qty : ${p.quantity}
                        </p>
                    `).join('')}
                </div>

                <div class="card-footer d-flex justify-content-between">
                    <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">
                        Edit
                    </button>
                    <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">
                        Remove
                    </button>
                </div>

            </div>
        </div>`
    }
    cartContainer.innerHTML = result;
}
makeApicall(CART_URL, "GET")
    .then(res => {
        let CartArr = res
        createcartscard(CartArr)
    })
    .catch(err => {
        cl(err)
    })

//create

function oncartsubmit(eve) {
    eve.preventDefault()
    let cart_obj = {
        userId: userIdcontrol.value,
        date: datecontrol.value,
        products: [
            {
                productId: productIdcontrol.value,
                quantity: quantitycontrol.value
            }
        ]
    }

    makeApicall(CART_URL, "POST")
        .then(res => {
            cartForm.reset()
            let col = document.createElement('div')
            col.className = 'col-md-4 mb-3 mt-5'
            col.id = res.id
            col.innerHTML = `
                    <div class="card h-100">

                            <div class="card-body">
                                <h5 class="card-title">Cart ID : ${res.id}</h5>
                                <p>UserId : ${cart_obj.userId}</p>
                                <p>Date : ${cart_obj.date}</p>

                                <h6>Products :</h6>
                                ${cart_obj.products.map(p => `
                                    <p>
                                    Product ID : ${p.productId} 
                                    | Qty : ${p.quantity}
                                    </p>
                                `).join('')}
                            </div>

                            <div class="card-footer d-flex justify-content-between">
                                <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">
                                    Edit
                                </button>
                                <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">
                                    Remove
                                </button>
                            </div>

                        </div>`

            cartContainer.prepend(col)
            snackbar(`The New Cart With Id ${res.id} Is Added Successfully !!`, 'success')
        })
        .catch(err => {
            cl(err)
        })
}

//edit

function onEdit(ele) {
    let EDIT_ID = ele.closest('.col-md-4').id
    localStorage.setItem('EDIT_ID', EDIT_ID)
    let EDIT_URL = `${BASE_URL}/carts/${EDIT_ID}`

    makeApicall(EDIT_URL, "GET")
        .then(res => {
            userIdcontrol.value = res.userId
            datecontrol.value = res.date
            productIdcontrol.value = res.products[0].productId
            quantitycontrol.value = res.products[0].quantity

            updatecartbtn.classList.remove('d-none')
            addcartbtn.classList.add('d-none')


        }).catch(err => {
            cl(err)

        })
}


function oncartupdate() {
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATED_URL = `${BASE_URL}/carts/${UPDATE_ID}`
    let UPDATED_OBJ = {
        userId: userIdcontrol.value,
        date: datecontrol.value,
        products: [
            {
                productId: productIdcontrol.value,
                quantity: quantitycontrol.value
            }
        ]

    }
    makeApicall(UPDATED_URL,"PATCH")
    .then(res =>{
        cl(res)
        cartForm.reset()
        let col = document.getElementById(UPDATE_ID)
        col.innerHTML = `
                    <div class="card h-100">

                            <div class="card-body">
                                <h5 class="card-title">Cart ID : ${res.id}</h5>
                                <p>UserId : ${UPDATED_OBJ.userId}</p>
                                <p>Date : ${UPDATED_OBJ.date}</p>

                                <h6>Products :</h6>
                                ${UPDATED_OBJ.products.map(p => `
                                    <p>
                                    Product ID : ${p.productId} 
                                    | Qty : ${p.quantity}
                                    </p>
                                `).join('')}
                            </div>

                            <div class="card-footer d-flex justify-content-between">
                                <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">
                                    Edit
                                </button>
                                <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">
                                    Remove
                                </button>
                            </div>

                        </div>`

                        updatecartbtn.classList.add('d-none')
                        addcartbtn.classList.remove('d-none')

                        snackbar(`The New cart with id ${res.id} is Updated Successfully !!! `, 'success')
    })
    .catch(err =>{
        cl(err)
    })
}

function onRemove(ele){
    let REMOVE_ID = ele.closest('.col-md-4').id
    let REMOVE_URL = `${BASE_URL}/carts/${REMOVE_ID}`

    Swal.fire({
        title: "Do you want to remove this?",
        showCancelButton: true,
        confirmButtonText: "REMOVE",
    }).then((result) => {
        if (result.isConfirmed) {

            makeApicall(REMOVE_URL, "DELETE")
                .then(res => {
                    ele.closest('.col-md-4').remove()
                    snackbar(`the cart with id ${REMOVE_ID}is removed successfully !!!`, 'success')
                })
                .catch(err => {
                    snackbar(err)
                })

        }

    });
    
}


cartForm.addEventListener('submit', oncartsubmit)
updatecartbtn.addEventListener('click', oncartupdate)