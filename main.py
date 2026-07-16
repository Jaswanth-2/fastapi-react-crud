from fastapi import FastAPI,Depends
from fastapi.middleware.cors import CORSMiddleware
from models import departments
from database import SessionLocal ,engine
import databasemodel
from sqlalchemy.orm import Session

app=FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"]
)
databasemodel.Base.metadata.create_all(bind=engine)

@app.get("/")
def root():
    return"hello na tha inga"

departments_list=[departments(id=1,name="siva",salary=10000.0,dep="IT"),
                  departments(id=2,name="ramkumar",salary=30000.00,dep="HR"),
                  departments(id=6,name="ramkumar",salary=30000.00,dep="HR"),
                  departments(id=3,name="kumar",salary=40000.00,dep="IT"),
                  departments(id=5,name="ramkumar",salary=30000.00,dep="HR")]

# injection of database session
def get_db():
    db=SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    db=SessionLocal()
    try:
        count=db.query(databasemodel.departments).count()
        if count==0:
            for dep in departments_list:
                db.add(databasemodel.departments(**dep.model_dump()))
            db.commit()
    finally:
        db.close()
init_db()

@app.get("/sample")
def sample(db:Session= Depends(get_db)): 
    db_departments=db.query(databasemodel.departments).all()
    return db_departments

@app.get("/sample/{id}")
def get_dep_id(id:int,db:Session=Depends(get_db)):
    db_department=db.query(databasemodel.departments).filter(databasemodel.departments.id==id).first()
    if db_department:
        return db_department    
    return"not found"

@app.post("/sample")
def department(dep:departments,db:Session=Depends(get_db)):
    new_dep=databasemodel.departments(**dep.model_dump())
    db.add(new_dep)
    db.commit()
    db.refresh(new_dep)
    return new_dep

@app.put("/sample")
def update_departments(id:int,dep:departments,db:Session=Depends(get_db)):
    db_departments=db.query(databasemodel.departments).filter(databasemodel.departments.id==id).first()
    if db_departments:
        db_departments.id=dep.id
        db_departments.name=dep.name
        db_departments.salary=dep.salary
        db_departments.dep=dep.dep
        db.commit()
        db.refresh(db_departments)
        return "product updated"
    else:
        return "not found"

@app.delete("/sample/{id}")
def delete_dep(id:int,db :Session=Depends(get_db)):
    db_departments=db.query(databasemodel.departments).filter(databasemodel.departments.id==id).first()
    if db_departments:
        db.delete(db_departments)
        db.commit()
        return"product deleted"
    else:
        return"not found"
