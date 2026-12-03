from argparse import ArgumentParser
from pathlib import Path
import os
import json
import hashlib
import shutil
import subprocess
import sys
import tempfile


RETIRED_PAGES = (
    "02_配置模板.html",
    "04_多属性战斗诊断.html",
    "06_成长模拟与卡点诊断.html",
    "08_回访与购买策略研究证据.html",
    "09_补充验证与未达标说明.html",
)


def build(output):
    repo = Path(__file__).resolve().parent
    source, dist = repo / "source", repo / "dist"
    if shutil.which("node") is None:
        raise SystemExit("构建需要 Node.js 22或更高版本，请先安装并加入 PATH。")
    if output == repo or output == source or source in output.parents:
        raise SystemExit("输出目录不能覆盖仓库根目录或源码目录。")
    subprocess.run(["node", "--test", str(repo / "tests/workshop.test.cjs")], cwd=repo, check=True)
    scratch_root = (repo / "outputs").resolve()
    scratch_root.mkdir(exist_ok=True)
    stage = Path(tempfile.mkdtemp(prefix="build-", dir=scratch_root)).resolve()
    assert stage.parent == scratch_root and stage.name.startswith("build-")
    try:
        shutil.copytree(dist, stage, dirs_exist_ok=True)
        shutil.copytree(source, stage / "_构建", dirs_exist_ok=True)
        shutil.copytree(source / "connected-core", stage / "支持资料/一体化成长", dirs_exist_ok=True)
        shutil.copytree(source / "build-assets", stage / "支持资料", dirs_exist_ok=True)
        env = dict(os.environ, PYTHONIOENCODING="utf-8")
        for script in ["build_growth.py"]:
            subprocess.run([sys.executable, str(stage / "_构建" / script)], cwd=stage, env=env, check=True)
        if output != dist.resolve():
            shutil.copytree(dist, output, dirs_exist_ok=True)
        output.mkdir(parents=True, exist_ok=True)
        for name in ["数值工坊.html"]:
            html = (stage / name).read_text(encoding="utf-8")
            html = html.replace("离线可用 · 数据留在本机", "计算在浏览器完成 · 设置可导出")
            html = html.replace("本地运行 · 文件可保存", "计算在浏览器完成 · 设置可导出")
            (output / name).write_text(html, encoding="utf-8")
        shutil.copyfile(output / "数值工坊.html", output / "index.html")
        for name in RETIRED_PAGES:
            (output / name).unlink(missing_ok=True)
        records = [
            {"file": file.relative_to(output).as_posix(),
             "bytes": file.stat().st_size,
             "sha256": hashlib.sha256(file.read_bytes()).hexdigest()}
            for file in sorted(output.rglob("*"))
            if file.is_file() and not any(part.startswith(".") for part in file.relative_to(output).parts)
        ]
        if output == dist.resolve():
            (repo / "release-files.json").write_text(json.dumps({
                "files": records, "totalBytes": sum(row["bytes"] for row in records)
            }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print("构建完成：" + str(output))
    finally:
        if stage.parent != scratch_root or not stage.name.startswith("build-"):
            raise RuntimeError("临时构建目录超出预期范围，已停止清理。")
        shutil.rmtree(stage)


if __name__ == "__main__":
    parser = ArgumentParser(description="从本仓库构建数值工坊")
    parser.add_argument("--output", type=Path, default=Path(__file__).resolve().parent / "dist")
    build(parser.parse_args().output.resolve())
