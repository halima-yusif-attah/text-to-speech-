FROM amazonlinux:2023

# Install Python 3.12, pip, and build dependencies using yum
RUN yum update -y && \
    yum install -y python3-pip python3-devel gcc gcc-c++ python3-setuptools && \
    yum clean all

# Install Python packages into the layer's directory
COPY requirements.txt .
RUN pip3 install -r requirements.txt --target /opt/python

# Final cleanup
RUN rm requirements.txt

