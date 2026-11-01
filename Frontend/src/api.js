const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

function getUserId(){
    let id=localStorage.getItem("openchat_user_id");

    if(!id) {
        id=crypto.randomUUID();
        localStorage.setItem("openchat_user_id", id);
    }
    return id;
}

export const apiFetch=(path,options = {})=>{
    return fetch(API_URL+path,{
        ...options,
        headers:{
            "Content-Type": "application/json",
            "x-user-id": getUserId(),
            ...options.headers
        }
    });
}
   
