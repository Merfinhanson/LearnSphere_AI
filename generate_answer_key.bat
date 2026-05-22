@echo off
echo Installing Python dependencies...
pip install reportlab

echo.
echo Generating answer key PDF...
python generate_answer_key.py

echo.
echo Done! Check for Answer_Key_Computer_Science.pdf
pause