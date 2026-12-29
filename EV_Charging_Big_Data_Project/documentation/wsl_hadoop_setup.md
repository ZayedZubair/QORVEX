# WSL Ubuntu 22.04, Java 11, Hadoop 3.4.1 & HDFS Setup Guide (Steps 1.3–1.5)

Follow every step below in order on **your Windows computer**. Wherever you see `yourname`, replace it with **your own lowercase first name with no spaces** (for example: `zayed`).

> **Screenshot reminders (Pages 2 & 6 of instructor brief):**
> - Capture **full screen** showing the Windows taskbar, clock, date, and terminal prompt (`yourname@machine`).
> - Save unedited screenshots into `evidence/` named `step1-3_1.png`, `step1-4_1.png`, `step1-5_1.png`, etc.
> - Record every error and fix in your handwritten logbook.

---

## Setup A: Install Ubuntu 22.04 on Windows (WSL)

Open **PowerShell as Administrator** on Windows:

```powershell
wsl --install -d Ubuntu-22.04
```

Restart Windows if prompted, then launch **Ubuntu 22.04** from the Start Menu.

---

## Setup B: Create Your Personal Linux User

When Ubuntu opens for the first time, create your lowercase username (e.g. `zayed`), set a password you will remember, and verify admin (`sudo`) access:

```bash
whoami
groups
```

If Ubuntu opens as `root` instead of your username, create the user manually:

```bash
adduser yourname
usermod -aG sudo yourname
su - yourname
```

---

## Setup C: Install Java 11, SSH, Python Tools, Git & wget

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y openjdk-11-jdk openssh-server python3-pip python3-venv git wget

# Confirm Java 11
java -version

# Start SSH and configure passwordless SSH to localhost (required by Hadoop)
sudo service ssh start
ssh-keygen -t rsa -P '' -f ~/.ssh/id_rsa
cat ~/.ssh/id_rsa.pub >> ~/.ssh/authorized_keys
chmod 0600 ~/.ssh/authorized_keys

# Test SSH login to localhost (type 'yes' once, then exit)
ssh localhost
exit
```

*(Take `step1-3_1.png` showing `whoami`, `java -version`, and successful `ssh localhost` with clock visible.)*

---

## Setup D: Download and Unpack Hadoop 3.4.1

```bash
cd ~
wget https://archive.apache.org/dist/hadoop/common/hadoop-3.4.1/hadoop-3.4.1.tar.gz
tar -xzf hadoop-3.4.1.tar.gz
mv hadoop-3.4.1 hadoop
rm hadoop-3.4.1.tar.gz
ls ~/hadoop
```

---

## Setup E: Environment Variables (`~/.bashrc` and `hadoop-env.sh`)

Append the required variables to `~/.bashrc`:

```bash
cat <<'EOF' >> ~/.bashrc

# Java, Hadoop & PySpark environment variables (IMSciences BDA)
export JAVA_HOME=/usr/lib/jvm/java-11-openjdk-amd64
export HADOOP_HOME=$HOME/hadoop
export HADOOP_INSTALL=$HADOOP_HOME
export HADOOP_MAPRED_HOME=$HADOOP_HOME
export HADOOP_COMMON_HOME=$HADOOP_HOME
export HADOOP_HDFS_HOME=$HADOOP_HOME
export YARN_HOME=$HADOOP_HOME
export HADOOP_COMMON_LIB_NATIVE_DIR=$HADOOP_HOME/lib/native
export PATH=$PATH:$HADOOP_HOME/sbin:$HADOOP_HOME/bin
export PYSPARK_PYTHON=$HOME/bda/bin/python3
export PYSPARK_DRIVER_PYTHON=$HOME/bda/bin/python3
EOF

source ~/.bashrc
```

Set `JAVA_HOME` inside `~/hadoop/etc/hadoop/hadoop-env.sh`:

```bash
echo 'export JAVA_HOME=/usr/lib/jvm/java-11-openjdk-amd64' >> ~/hadoop/etc/hadoop/hadoop-env.sh
```

---

## Setup F: Configure HDFS (Single-Node)

Create NameNode and DataNode directories in your home folder:

```bash
mkdir -p ~/hadoop_data/hdfs/namenode
mkdir -p ~/hadoop_data/hdfs/datanode
```

Write `~/hadoop/etc/hadoop/core-site.xml`:

```xml
<configuration>
  <property>
    <name>fs.defaultFS</name>
    <value>hdfs://localhost:9000</value>
  </property>
</configuration>
```

*Why?* `fs.defaultFS` tells Hadoop and PySpark that the default distributed filesystem runs locally on port `9000`.

Write `~/hadoop/etc/hadoop/hdfs-site.xml`:

```xml
<configuration>
  <property>
    <name>dfs.replication</name>
    <value>1</value>
  </property>
  <property>
    <name>dfs.namenode.name.dir</name>
    <value>file:///home/yourname/hadoop_data/hdfs/namenode</value>
  </property>
  <property>
    <name>dfs.datanode.data.dir</name>
    <value>file:///home/yourname/hadoop_data/hdfs/datanode</value>
  </property>
</configuration>
```

*(Replace `yourname` with your actual Linux username!)*
- `dfs.replication = 1`: Single-machine setup only has 1 DataNode, so 1 copy avoids under-replicated block warnings.
- `dfs.namenode.name.dir`: Stores HDFS metadata/namespace safely inside your home folder.
- `dfs.datanode.data.dir`: Stores the actual data blocks inside your home folder.

---

## Setup G: Format NameNode (ONCE ONLY) & Start HDFS

> **Warning:** Run `hdfs namenode -format` **only once**! Re-formatting later can erase or break your HDFS metadata and cause DataNode mismatch errors.

```bash
hdfs namenode -format
start-dfs.sh
jps
```

Expected `jps` output must include:
- `NameNode`
- `DataNode`
- `SecondaryNameNode`

Open **http://localhost:9870** in your Windows browser to verify the NameNode Web UI and its start time.

*(After every WSL restart in the future, run only: `sudo service ssh start && start-dfs.sh`. Before shutting down, run `stop-dfs.sh`.)*

*(Take `step1-4_1.png` showing `core-site.xml`, `hdfs-site.xml`, `jps`, and the NameNode UI on port 9870.)*

---

## Step 1.5: Core HDFS Commands & Copying Data from Windows

Create your personal HDFS folder and project subfolders:

```bash
# Create HDFS directories (replace PART_CODE with your instructor's code)
hdfs dfs -mkdir -p /user/$USER/ev_project/raw
hdfs dfs -mkdir -p /user/$USER/ev_project/processed
hdfs dfs -mkdir -p /user/$USER/ev_project/output

# Optional: copy a file from Windows Downloads into WSL first
# cp /mnt/c/Users/YOUR_WINDOWS_USER/Downloads/boulder_ev_charging_raw.csv data/raw/

# Put raw dataset CSV into HDFS
hdfs dfs -put data/raw/boulder_ev_charging_raw.csv /user/$USER/ev_project/raw/

# Verify listing (shows file dates and sizes for screenshots)
hdfs dfs -ls -h /user/$USER/ev_project/raw/

# Preview first 5 lines using cat piped to head
hdfs dfs -cat /user/$USER/ev_project/raw/boulder_ev_charging_raw.csv | head -n 5

# Check disk usage
hdfs dfs -du -h /user/$USER/ev_project/

# Check filesystem health and block integrity
hdfs fsck /user/$USER/ev_project/raw/boulder_ev_charging_raw.csv

# Copy back from HDFS to local folder (test get)
hdfs dfs -get /user/$USER/ev_project/raw/boulder_ev_charging_raw.csv /tmp/boulder_verify.csv
head -n 3 /tmp/boulder_verify.csv
rm /tmp/boulder_verify.csv
```

*(Take `step1-5_1.png` showing the commands and output with file dates visible.)*

---

## Setup H: Python Virtual Environment (`~/bda`)

```bash
python3 -m venv ~/bda
source ~/bda/bin/activate
cd ~/EV_Charging_Big_Data_Project   # adjust path to your repo folder
pip install --upgrade pip
pip install -r requirements.txt

# Verify PySpark is exactly 3.5.7
python3 -c "import pyspark, numpy, pandas, pyarrow; print('PySpark:', pyspark.__version__, '| NumPy:', numpy.__version__, '| Pandas:', pandas.__version__, '| PyArrow:', pyarrow.__version__)"

# Start Jupyter Notebook and open the printed localhost link in Windows browser
jupyter notebook --no-browser
```

---

## Troubleshooting (From Page 13–14 Common Errors Table)
- **SSH refused on port 22:** `sudo service ssh start`
- **HDFS command not found:** `source ~/.bashrc` and double-check Setup E
- **Connection refused on port 9000:** Run `start-dfs.sh`, then confirm with `jps`
- **No module named pyspark:** Activate `source ~/bda/bin/activate` before launching Jupyter
- **Python version mismatch:** Ensure both `PYSPARK_PYTHON` and `PYSPARK_DRIVER_PYTHON` point to `$HOME/bda/bin/python3`
