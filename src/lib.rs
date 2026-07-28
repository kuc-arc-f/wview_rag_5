use dotenvy::dotenv;
use std::ffi::{CStr, CString};
use std::os::raw::c_char;
use std::io::{self, Write};
use rusqlite::{Connection, Result, params};
use serde::{Deserialize, Serialize};

mod mod_history;
mod mod_search;

const TOP_K: usize = 1;

#[derive(Serialize, Deserialize, Debug)]
struct History {
    id: i64,
    input: String,
    content: String,
    created_at: String,
}

async fn GetEmbedding(api_key: &str, text: &str) -> anyhow::Result<Vec<f32>> {
    let embedding_values = mod_search::get_embedding(&api_key, &text).await.unwrap();
    Ok(embedding_values)
}

#[no_mangle]
pub extern "C" fn rag_search(input: *const c_char) -> *mut c_char {
    let runtime = tokio::runtime::Runtime::new().unwrap();
    dotenv().ok(); 

    let api_key = std::env::var("GEMINI_API_KEY")
        .expect("GEMINI_API_KEY not set");   

    // nullチェック
    if input.is_null() {
        return std::ptr::null_mut();
    }

    // C文字列 → Rustの&str
    let c_str = unsafe { CStr::from_ptr(input) };
    let input_str = match c_str.to_str() {
        Ok(s) => s,
        Err(_) => return std::ptr::null_mut(), // 不正なUTF-8の場合
    };
    let mut out_str = "".to_string();
    let query = input_str.clone();
    runtime.block_on(async {
        let text = input_str.clone();
        let input_f32 = GetEmbedding(&api_key, &input_str).await.unwrap();
        let vlen = input_f32.len();
        println!("取得成功! ベクトル次元数: {}", vlen);
        //let tmp1 = format!("vlen={}", vlen);         
        //out_str = "ok , GetEmbedding ".to_string();
        let ret_str : String = mod_search::db_search(&input_f32, TOP_K, input_str.to_string());
        out_str = ret_str.clone();  
    });

    match CString::new(out_str) {
        Ok(c_string) => c_string.into_raw(),
        Err(_) => std::ptr::null_mut(),
    }
}

#[no_mangle]
pub extern "C" fn delete_history(id: i64) -> i32 {
    let ret = mod_history::delete_history(id);

    return 1;
}

#[no_mangle]
pub extern "C" fn add_hisory(input: *const c_char, content: *const c_char) -> i32 {
    // nullチェック
    if input.is_null() {
        return -1;
    }
    if content.is_null() {
        return -1;
    }

    // C文字列 → Rustの&str
    let c_str = unsafe { CStr::from_ptr(input) };
    let input_str = match c_str.to_str() {
        Ok(s) => s,
        Err(_) => return -1,
    };
    let c_content_str = unsafe { CStr::from_ptr(content) };
    let content_str = match c_content_str.to_str() {
        Ok(s) => s,
        Err(_) => return -1,
    };    

    let ret = mod_history::add_hisory(&input_str, &content_str);
    return 1;
}

#[no_mangle]
pub extern "C" fn list_history() -> *mut c_char {
    let arr: Vec::<History> = mod_history::list_history().expect("REASON");
    // println!("{:#?}", arr);
    let json_str = serde_json::to_string(&arr).unwrap();
    let s = CString::new(json_str.clone()).unwrap();
    s.into_raw()
}

#[no_mangle]
pub extern "C" fn add(a: i32, b: i32) -> i32 {
    a + b
}

/// 引数に文字列を受け取り、加工して返す例
#[no_mangle]
pub extern "C" fn process_string(input: *const c_char) -> *mut c_char {
    // nullチェック
    if input.is_null() {
        return std::ptr::null_mut();
    }

    // C文字列 → Rustの&str
    let c_str = unsafe { CStr::from_ptr(input) };
    let input_str = match c_str.to_str() {
        Ok(s) => s,
        Err(_) => return std::ptr::null_mut(), // 不正なUTF-8の場合
    };

    // 何か処理する（例：大文字化 + 接尾辞）
    let result = format!("Processed: {}", input_str.to_uppercase());

    // CStringに変換して所有権を手放す（呼び出し側が解放する）
    match CString::new(result) {
        Ok(c_string) => c_string.into_raw(), // *mut c_char を返す
        Err(_) => std::ptr::null_mut(),
    }
}

#[no_mangle]
pub extern "C" fn get_message() -> *mut c_char {
    let s = CString::new("hello Rust").unwrap();
    s.into_raw()
}

pub extern "C" fn greet(name: *mut c_char) {
    unsafe {
        if name.is_null() { return; }
        let c_str = std::ffi::CStr::from_ptr(name);
        if let Ok(s) = c_str.to_str() {
            println!("Hello, {}!", s);
        }
    }
}

#[no_mangle]
pub extern "C" fn free_message(ptr: *mut c_char) {
    if !ptr.is_null() {
        unsafe {
            let _ = CString::from_raw(ptr);
        }
    }
}
