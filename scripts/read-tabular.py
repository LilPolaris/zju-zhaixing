"""Read a CSV or Excel worksheet as a UTF-8 JSON table."""

import argparse
import csv
import io
import json
import sys
from datetime import date, time
from pathlib import Path


class TableError(ValueError):
    pass


def cell_text(value):
    if value is None:
        return ""
    if isinstance(value, (date, time)):
        return value.isoformat()
    if isinstance(value, float) and value.is_integer():
        return str(int(value))
    return str(value).strip()


def csv_rows(path):
    raw = path.read_bytes()
    for encoding in ("utf-8-sig", "utf-8", "gb18030"):
        try:
            decoded = raw.decode(encoding)
            break
        except UnicodeDecodeError:
            continue
    else:
        raise TableError("CSV 须使用 UTF-8 或 GB18030 编码。")

    reader = csv.reader(io.StringIO(decoded, newline=""), strict=True)
    row_number = 1
    for row in reader:
        yield row_number, row
        row_number = reader.line_num + 1


def unique_headers(cells):
    reserved = set(cells)
    used = set()
    headers = []
    for index, cell in enumerate(cells, start=1):
        base = cell or f"列{index}"
        name, suffix = base, 2
        while name in used or (name in reserved and name != cell):
            name = f"{base}#{suffix}"
            suffix += 1
        headers.append(name)
        used.add(name)
    return headers


def read_table(numbered_rows, header_row):
    headers = None
    rows = []
    for row_number, row in numbered_rows:
        cells = [cell_text(value) for value in row]
        if headers is None:
            if header_row == "auto" and not any(cells):
                continue
            if header_row != "auto" and row_number < header_row:
                continue
            if not any(cells) or (header_row != "auto" and row_number != header_row):
                raise TableError("指定的表头行为空或不存在。")
            headers = unique_headers(cells)
        elif any(cells):
            if any(cells[len(headers):]):
                raise TableError(f"第 {row_number} 行包含表头范围之外的数据。")
            rows.append({
                "rowNumber": row_number,
                "cells": dict(zip(headers, cells + [""] * max(0, len(headers) - len(cells)))),
            })

    if headers is None:
        raise TableError("没有找到表头行。")
    return {"headers": headers, "rows": rows}


def read_xlsx(path, sheet, header_row):
    try:
        from openpyxl import load_workbook
    except ImportError as error:
        raise TableError("读取 XLSX 需要 Python 的 openpyxl。") from error

    workbook = load_workbook(path, read_only=True, data_only=True)
    try:
        if sheet is not None and sheet not in workbook.sheetnames:
            raise TableError("工作簿中未找到指定工作表。")
        worksheet = workbook[sheet] if sheet is not None else workbook.worksheets[0]
        return read_table(enumerate(worksheet.values, start=1), header_row)
    finally:
        workbook.close()


def parse_header_row(value):
    if value == "auto":
        return value
    if not value.isascii() or not value.isdecimal() or int(value) < 1:
        raise argparse.ArgumentTypeError("表头行必须是正整数或 auto。")
    return int(value)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("--sheet")
    parser.add_argument("--header-row", type=parse_header_row, default=1)
    parser.add_argument("--emit-json", default="-")
    args = parser.parse_args()

    try:
        if args.input.suffix.lower() == ".xlsx":
            table = read_xlsx(args.input, args.sheet, args.header_row)
        elif args.input.suffix.lower() == ".csv":
            if args.sheet is not None:
                raise TableError("--sheet 仅适用于 XLSX。")
            table = read_table(csv_rows(args.input), args.header_row)
        else:
            raise TableError("输入必须是 XLSX 或 CSV 文件。")
        output = (json.dumps(table, ensure_ascii=False) + "\n").encode("utf-8")
        if args.emit_json == "-":
            sys.stdout.buffer.write(output)
        else:
            Path(args.emit_json).write_bytes(output)
    except TableError as error:
        parser.exit(1, f"{error}\n")
    except Exception:
        parser.exit(1, "无法读取表格或写入 JSON，请检查文件格式和路径。\n")


if __name__ == "__main__":
    main()
