let errorMsg = document.querySelector(".error_msg");
if(errorMsg){
    setTimeout(() => {
        errorMsg.style.display = "none"
    }, 2000);
}
let successMsg = document.querySelector(".success_msg");
if(successMsg){
    setTimeout(() => {
        successMsg.style.display = "none"
    }, 2000);
}