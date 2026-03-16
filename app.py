from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from deep_translator import GoogleTranslator

app = FastAPI(title="AI Translator API")

# Mount the static directory
app.mount("/static", StaticFiles(directory="static"), name="static")

class TranslationRequest(BaseModel):
    text: str
    target_lang: str

class TranslationResponse(BaseModel):
    translation: str
    source_lang: str
    target_lang: str

@app.get("/")
async def read_index():
    return FileResponse("static/index.html")

@app.get("/api/languages")
async def get_languages():
    # Get supported languages as a dictionary
    langs = GoogleTranslator().get_supported_languages(as_dict=True)
    return langs

@app.post("/api/translate", response_model=TranslationResponse)
async def translate_text(req: TranslationRequest):
    try:
        translator = GoogleTranslator(source='auto', target=req.target_lang)
        translation = translator.translate(req.text)
        return TranslationResponse(
            translation=translation,
            source_lang="auto",
            target_lang=req.target_lang
        )
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)
