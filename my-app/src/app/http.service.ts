import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders
} from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class HttpService {

  private baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  private getApiUrl(url: string, ignoreBaseUrl: boolean = false): string {
    return ignoreBaseUrl ? url : `${this.baseUrl}/${url}`;
  }

  private pipeSuccessResponse(httpRequest: any, method: string): Promise<any> {
    return new Promise((resolve, reject) => {
      httpRequest.subscribe(
        (response: any) => {
          resolve(response);
        },
        (error: HttpErrorResponse) => {
          reject(error);
        }
      );
    });
  }

  public getData(
    url: string,
    data: object = {},
    headers: object = {},
    ignoreBaseUrl: boolean = false
  ): Promise<any> {
    const apiUrl = this.getApiUrl(url, ignoreBaseUrl);
    return this.pipeSuccessResponse(
      this.http.get(apiUrl, {
        params: { ...data },
        headers: new HttpHeaders({ ...headers })
      }),
      'GET'
    );
  }

  public postData(
    url: string,
    data: object = {},
    headers: object = {},
    ignoreBaseUrl: boolean = false
  ): Promise<any> {
    const apiUrl = this.getApiUrl(url, ignoreBaseUrl);
    return this.pipeSuccessResponse(
      this.http.post(apiUrl, data, {
        headers: new HttpHeaders({ ...headers }),
        observe: 'response'
      }),
      'POST'
    );
  }

  public putData(
    url: string,
    data: object = {},
    headers: object = {},
    ignoreBaseUrl: boolean = false
  ): Promise<any> {
    const apiUrl = this.getApiUrl(url, ignoreBaseUrl);
    return this.pipeSuccessResponse(
      this.http.put(apiUrl, data, {
        headers: new HttpHeaders({ ...headers })
      }),
      'PUT'
    );
  }

  public patchData(
    url: string,
    data: object = {},
    headers: object = {},
    ignoreBaseUrl: boolean = false
  ): Promise<any> {
    const apiUrl = this.getApiUrl(url, ignoreBaseUrl);
    return this.pipeSuccessResponse(
      this.http.patch(apiUrl, data, {
        headers: new HttpHeaders({ ...headers })
      }),
      'PATCH'
    );
  }

  public deleteData(
    url: string,
    data: object = {},
    headers: object = {},
    ignoreBaseUrl: boolean = false
  ): Promise<any> {
    const apiUrl = this.getApiUrl(url, ignoreBaseUrl);
    return this.pipeSuccessResponse(
      this.http.delete(apiUrl, {
        params: { ...data },
        headers: new HttpHeaders({ ...headers })
      }),
      'DELETE'
    );
  }
}