import streamlit as st
import requests


BACKEND_URL = "http://localhost:3001/ask"

st.set_page_config(
    page_title="Yoga Wellness Assistant",
    page_icon="🧘‍♀️",
    layout="centered"
)

st.title("🧘‍♀️ Yoga Wellness Assistant")
st.caption("Ask questions about yoga poses, breathing practices, and safety guidelines")


if "messages" not in st.session_state:
    st.session_state.messages = []


for msg in st.session_state.messages:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])


user_input = st.chat_input("Ask a yoga-related question...")

if user_input:
    
    st.session_state.messages.append({
        "role": "user",
        "content": user_input
    })
    with st.chat_message("user"):
        st.markdown(user_input)

   
    payload = {
        "query": user_input,
        "history": st.session_state.messages[:-1]  
    }

   
    try:
        response = requests.post(BACKEND_URL, json=payload, timeout=60)
        response.raise_for_status()
        data = response.json()

        answer = data.get("answer", "No response received.")
        is_unsafe = data.get("isUnsafe", False)
        warning = data.get("warning")
        sources = data.get("sources", [])

    except Exception as e:
        answer = f"⚠️ Error connecting to backend: {e}"
        is_unsafe = False
        warning = None
        sources = []

   
    with st.chat_message("assistant"):
        if is_unsafe and warning:
            st.error(warning)

        st.markdown(answer)

        if sources:
            with st.expander("📚 Sources"):
                for src in sources:
                    st.markdown(f"- {src}")

    
    st.session_state.messages.append({
        "role": "assistant",
        "content": answer
    })
