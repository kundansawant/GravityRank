@echo off
curl.exe -i -X POST https://openrouter.ai/api/v1/chat/completions ^
-H "Authorization: Bearer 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" ^
-H "Content-Type: application/json" ^
-d "{\"model\": \"google/gemma-2-9b-it:free\", \"messages\": [{\"role\": \"user\", \"content\": \"Say hello\"}]}"
