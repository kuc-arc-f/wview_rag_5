use rusqlite::{Connection, Result, params};
use std::io::{self, Write};

static DB_PATH: &'static str = "./example.db";

// データベース接続の初期化
fn init_db() -> rusqlite::Result<Connection> {
    let conn = Connection::open(DB_PATH)?;
    
    conn.execute(
        "CREATE TABLE IF NOT EXISTS history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            input TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at TEXT,
            updated_at TEXT
        );
        ",
        [], // パラメータなし
    )?;
    
    Ok(conn)
}

/**
*
* @param
*
* @return
*/
pub fn add_hisory(input: &str, content: &str) -> rusqlite::Result<()> {

    let conn = match init_db() {
        Ok(conn) => conn,
        Err(e) => {
            eprintln!("データベースの初期化に失敗しました: {}", e);
            return Ok(());
        }
    };    
    conn.execute(
        "INSERT INTO history (input, content) VALUES (?1 , ?2)",
        params![input, content],
    )?;
    println!("add success : {}", input);
    Ok(())
}

/**
*
* @param
*
* @return
*/
pub fn delete_history(id: i64) -> rusqlite::Result<()> {
    let conn = match init_db() {
        Ok(conn) => conn,
        Err(e) => {
            eprintln!("データベースの初期化に失敗しました: {}", e);
            return Ok(());
        }
    };
    let rows_affected = conn.execute(
        "DELETE FROM history WHERE id = ?1",
        params![id],
    )?;
    
    if rows_affected > 0 {
        println!("id #{} delete , OK", id);
    } else {
        println!("ID {} none record", id);
    }
    
    Ok(())
}

/**
*
* @param
*
* @return
*/
pub fn list_history() -> rusqlite::Result<Vec<super::History>> {
    //let mut todos = Vec::new();
    let mut todos = Vec::<super::History>::new();
    let conn = match init_db() {
        Ok(conn) => conn,
        Err(e) => {
            eprintln!("データベースの初期化に失敗しました: {}", e);
            return Ok(todos);
        }
    };

    let mut stmt = conn.prepare("SELECT id, input, content FROM history ORDER BY id DESC LIMIT 100")?;
    
    let todo_iter = stmt.query_map([], |row| {
        Ok(super::History {
            id: row.get(0)?,
            input: row.get(1)?,
            content: row.get(2)?,
            created_at: "".to_string(),
        })
    })?;
    
    for todo in todo_iter {
        todos.push(todo?);
    }
    
    Ok(todos)
}