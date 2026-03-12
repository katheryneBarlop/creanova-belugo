const waBtn = document.getElementById("waButton");
const waChat = document.getElementById("waChat");
const waClose = document.getElementById("waClose");


waBtn.onclick = () => {

waChat.style.display = "block";

};


waClose.onclick = () => {

waChat.style.display = "none";

};


/* abrir automaticamente */

setTimeout(() => {

waChat.style.display = "block";

}, 5000);