"""O item existe, mas é de outra pessoa. Quatro jeitos de escrever a mesma rota.
The item exists, but belongs to someone else. Four ways to write the same route.

pip install fastapi httpx"""
import sqlite3
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel

db = sqlite3.connect(":memory:", check_same_thread=False)
db.row_factory = sqlite3.Row
db.executescript("""
CREATE TABLE item (id INTEGER PRIMARY KEY, owner TEXT, title TEXT, internal_note TEXT);
INSERT INTO item VALUES (1, 'ana', 'violin', 'paid 900'), (2, 'bia', 'bicycle', 'paid 300');
""")
app = FastAPI()


class ItemPublic(BaseModel):
    id: int
    title: str


def find(sql, *args):
    row = db.execute(sql, args).fetchone()
    if row is None:
        raise HTTPException(404)
    return dict(row)


@app.get("/check-after/{id}", response_model=ItemPublic)
def check_after(id: int, me: str):
    item = find("SELECT * FROM item WHERE id = ?", id)
    if item["owner"] != me:
        raise HTTPException(403)
    return item


@app.get("/in-the-query/{id}", response_model=ItemPublic)
def in_the_query(id: int, me: str):
    return find("SELECT * FROM item WHERE id = ? AND owner = ?", id, me)


@app.get("/forgot-to-check/{id}", response_model=ItemPublic)
def forgot_to_check(id: int, me: str):
    return find("SELECT * FROM item WHERE id = ?", id)


@app.get("/no-response-model/{id}")
def no_response_model(id: int, me: str):
    return find("SELECT * FROM item WHERE id = ? AND owner = ?", id, me)


api = TestClient(app)
print("bia asks for      her own (2)  ana's (1)  missing (9)")
for route in ("check-after", "in-the-query", "forgot-to-check"):
    a, b, c = (api.get(f"/{route}/{id}?me=bia").status_code for id in (2, 1, 9))
    print(f"{route:<17} {a}          {b}        {c}")
print()
print("with response_model   ", api.get("/in-the-query/2?me=bia").text)
print("without response_model", api.get("/no-response-model/2?me=bia").text)
