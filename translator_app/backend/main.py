from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from googletrans import Translator
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Allow CORS for local Flutter development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

translator = Translator()

class TranslationRequest(BaseModel):
    text: str
    target_language: str
    source_language: str = "auto"

class TranslationResponse(BaseModel):
    original_text: str
    translated_text: str
    target_language: str
    source_language: str

@app.post("/translate", response_model=TranslationResponse)
async def translate_text(request: TranslationRequest):
    try:
        # Perform translation
        result = translator.translate(
            request.text, 
            dest=request.target_language, 
            src=request.source_language
        )
        return TranslationResponse(
            original_text=request.text,
            translated_text=result.text,
            target_language=request.target_language,
            source_language=result.src
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
async def root():
    return {"message": "AI Translator API is running"}
