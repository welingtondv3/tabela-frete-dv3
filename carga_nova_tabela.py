import pandas as pd
import os, math
from supabase import create_client
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("VITE_SUPABASE_URL")
SUPABASE_KEY = os.getenv("VITE_SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("ERRO: Verifique o .env")
    exit(1)

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

xlsx_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "Tabela_de_frete_CEP-ORI-DEST.xlsx")
print(f"Lendo: {xlsx_path}")
df = pd.read_excel(xlsx_path)
print(f"Total: {len(df)} linhas")

def limpar(v):
    if v is None: return None
    if isinstance(v, float) and math.isnan(v): return None
    return v

def cep(v):
    v = limpar(v)
    if v is None: return None
    try: return str(int(float(v))).zfill(8)
    except: return None

def num(v):
    """Converte para float"""
    v = limpar(v)
    if v is None: return None
    try: return float(v)
    except: return None

def inteiro(v):
    """Converte para int (tipo_transporte)"""
    v = limpar(v)
    if v is None: return None
    try: return int(float(v))
    except: return None

def gris(v):
    """Converte GRIS para float — aceita string com vírgula"""
    v = limpar(v)
    if v is None: return None
    try:
        if isinstance(v, str):
            return float(v.replace(',', '.'))
        return float(v)
    except: return None

registros = []
for _, row in df.iterrows():
    registros.append({
        "descricao_percurso": limpar(row.get('DescricaoPercurso')),
        "descricao_origem":   limpar(row.get('DescricaoOrigem')),
        "descricao_destino":  limpar(row.get('DescricaoDestino')),
        "cep_ini_origem":     cep(row.get('CepIniOrigem')),
        "cep_fim_origem":     cep(row.get('CepFimOrigem')),
        "cep_ini_destino":    cep(row.get('CepIniDestino')),
        "cep_fim_destino":    cep(row.get('CepFimDestino')),
        "tipo_transporte":    inteiro(row.get('TipoTransporte')),
        "frete_peso":         num(row.get('FretePeso')),
        "pedagio":            num(row.get('Pedagio')),
        "gris":               gris(row.get('GRIS')),
    })

print("\nLimpando tabela...")
supabase.table("tabela_frete").delete().neq("id", 0).execute()
print("Tabela limpa!")

print(f"\nInserindo {len(registros)} registros...")
BATCH, erros = 200, 0
for i in range(0, len(registros), BATCH):
    lote = registros[i:i+BATCH]
    try:
        supabase.table("tabela_frete").insert(lote).execute()
        print(f"  Lote {i//BATCH+1}: {i+1} a {min(i+BATCH, len(registros))} ✓")
    except Exception as e:
        print(f"  ERRO lote {i//BATCH+1}: {e}")
        erros += 1

print(f"\nConcluído! {len(registros)} registros, {erros} erros.")
