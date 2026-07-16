from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy import Column,Integer,String,Float
Base=declarative_base()

class departments(Base):
    __tablename__ ="departments"
    id=Column(Integer,primary_key=True , index=True)
    name=Column(String(100))
    salary=Column(Float)
    dep=Column(String(30))