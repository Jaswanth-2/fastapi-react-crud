from pydantic import BaseModel

class departments(BaseModel):
    id:int
    name:str
    salary:float
    dep:str

    
    # def __init__(self,id:int , name:str,salary:float,dep:str):
    #     self.id=id
    #     self.name=name
    #     self.salary=salary
    #     self.dep=dep
