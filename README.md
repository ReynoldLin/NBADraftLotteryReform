### Backend
python -m venv venv
venv\Scripts\Activate
pip install -r requirements.txt
cd backend
uvicorn main:app --reload

### Frontend
cd frontend
npm install
npm start